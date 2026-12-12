"use client";

import { useRef, useState } from "react";
import { Camera, ImagePlus, Loader2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { BUCKET_RESPOSTAS, MAX_FOTOS } from "@/lib/discursivas/tipos";

// Fotos da folha de resolução. Sobem NA HORA (não no "entregar"): quando o
// aluno termina, a correção já pode começar — e no celular, onde a rede é
// pior, o upload acontece enquanto ele confere a próxima página.
//
// Compressão própria (não a do importador): letra à mão precisa de mais
// resolução que um gráfico de enunciado — 1280px deixava índice e expoente
// borrados numa folha A4 inteira. 2000px no maior lado, JPEG 0,82 ≈ 300–600 KB.

export type FotoResposta = {
  chave: string;
  previa: string;
  caminho: string | null;
  estado: "enviando" | "pronta" | "erro";
};

function comprimirFoto(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const MAX = 2000;
      let w = img.width;
      let h = img.height;
      if (w > MAX || h > MAX) {
        const f = MAX / Math.max(w, h);
        w = Math.round(w * f);
        h = Math.round(h * f);
      }
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("canvas"));
      ctx.fillStyle = "#fff"; // PNG com transparência não vira fundo preto
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(img.src);
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob"))), "image/jpeg", 0.82);
    };
    img.onerror = () => reject(new Error("imagem inválida"));
    img.src = URL.createObjectURL(file);
  });
}

export function FotosResposta({
  userId,
  fotos,
  onChange,
  desabilitado,
  maximo = MAX_FOTOS,
  rotuloLimite = "por questão",
}: {
  userId: string;
  fotos: FotoResposta[];
  onChange: (atualizar: (atual: FotoResposta[]) => FotoResposta[]) => void;
  desabilitado?: boolean;
  /** Teto de fotos (a prova inteira aceita mais páginas que uma questão). */
  maximo?: number;
  rotuloLimite?: string;
}) {
  const inputCamera = useRef<HTMLInputElement>(null);
  const inputGaleria = useRef<HTMLInputElement>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  async function enviar(arquivos: FileList | null) {
    if (!arquivos || arquivos.length === 0) return;
    setAviso(null);
    const vagas = maximo - fotos.length;
    const lista = Array.from(arquivos).filter((f) => f.type.startsWith("image/")).slice(0, vagas);
    if (arquivos.length > vagas) setAviso(`No máximo ${maximo} fotos ${rotuloLimite}.`);

    const supabase = createClient();
    for (const arquivo of lista) {
      const chave = crypto.randomUUID();
      const previa = URL.createObjectURL(arquivo);
      onChange((atual) => [...atual, { chave, previa, caminho: null, estado: "enviando" }]);
      try {
        const blob = await comprimirFoto(arquivo);
        const caminho = `${userId}/${chave}.jpg`;
        const { error } = await supabase.storage
          .from(BUCKET_RESPOSTAS)
          .upload(caminho, blob, { contentType: "image/jpeg", upsert: false });
        if (error) throw error;
        onChange((atual) => atual.map((f) => (f.chave === chave ? { ...f, caminho, estado: "pronta" } : f)));
      } catch {
        onChange((atual) => atual.map((f) => (f.chave === chave ? { ...f, estado: "erro" } : f)));
      }
    }
  }

  function remover(foto: FotoResposta) {
    onChange((atual) => atual.filter((f) => f.chave !== foto.chave));
    URL.revokeObjectURL(foto.previa);
    if (foto.caminho) {
      // Melhor esforço: se falhar, sobra um arquivo órfão na pasta do próprio aluno.
      void createClient().storage.from(BUCKET_RESPOSTAS).remove([foto.caminho]);
    }
  }

  const cheio = fotos.length >= maximo;

  return (
    <div className="flex flex-col gap-3">
      {fotos.length > 0 && (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {fotos.map((f, i) => (
            <div key={f.chave} className="relative aspect-[3/4] overflow-hidden rounded-xl border border-border bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element -- blob: local, não passa pelo otimizador */}
              <img src={f.previa} alt={`Página ${i + 1} da resolução`} className="h-full w-full object-cover" />
              <span className="absolute left-1.5 top-1.5 rounded-md bg-black/55 px-1.5 py-0.5 text-[10.5px] font-semibold text-white">
                {i + 1}
              </span>
              {f.estado === "enviando" && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/35">
                  <Loader2 size={22} className="animate-spin text-white" />
                </div>
              )}
              {f.estado === "erro" && (
                <div className="absolute inset-x-0 bottom-0 bg-questly-red px-2 py-1 text-center text-[10.5px] font-semibold text-white">
                  Falhou — remova e envie de novo
                </div>
              )}
              {!desabilitado && (
                <button
                  type="button"
                  onClick={() => remover(f)}
                  aria-label={`Remover página ${i + 1}`}
                  className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/55 text-white transition-colors hover:bg-black/75"
                >
                  <X size={14} strokeWidth={2.4} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {!desabilitado && !cheio && (
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => inputCamera.current?.click()}
            className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-questly-purple/35 bg-questly-purple-light/50 px-3 py-5 text-questly-purple-dark transition-colors hover:border-questly-purple/60 hover:bg-questly-purple-light"
          >
            <Camera size={22} strokeWidth={1.9} />
            <span className="text-[13px] font-semibold">Tirar foto</span>
            <span className="text-[11px] opacity-75">da folha resolvida</span>
          </button>
          <button
            type="button"
            onClick={() => inputGaleria.current?.click()}
            className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-border px-3 py-5 text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
          >
            <ImagePlus size={22} strokeWidth={1.9} />
            <span className="text-[13px] font-semibold">Escolher imagem</span>
            <span className="text-[11px] opacity-75">da galeria ou do computador</span>
          </button>
        </div>
      )}

      <input
        ref={inputCamera}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          void enviar(e.target.files);
          e.target.value = "";
        }}
      />
      <input
        ref={inputGaleria}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          void enviar(e.target.files);
          e.target.value = "";
        }}
      />

      {aviso && <p className="text-[12px] text-questly-red-dark">{aviso}</p>}
      <p className="text-[11.5px] leading-relaxed text-muted-foreground">
        Dica: fotografe de cima, com boa luz e a folha inteira no quadro. Letra legível = correção mais precisa.
      </p>
    </div>
  );
}
