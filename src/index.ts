import "dotenv/config";
import fs from "node:fs";
import path from "node:path";

import { Document } from "@langchain/core/documents";
import { OpenAIEmbeddings } from "@langchain/openai";
import { QdrantVectorStore } from "@langchain/qdrant";
import { QdrantClient } from "@qdrant/js-client-rest";

type Texto = { id: number; categoria: string; texto: string };

const url = process.env.QDRANT_URL ?? "http://localhost:6333";
const collectionName = "textos_tematicos";

// Mismo modelo para textos y consultas
const embeddings = new OpenAIEmbeddings({
  model: process.env.EMBEDDING_MODEL,
  apiKey: process.env.API_KEY,
  configuration: { baseURL: process.env.BASE_URL },
});

async function ingestar() {
  const rutaJson = path.join(import.meta.dirname, "text.json");
  const textos: Texto[] = JSON.parse(fs.readFileSync(rutaJson, "utf-8"));

  const docs = textos.map(
    (t) =>
      new Document({
        pageContent: t.texto,
        metadata: { id: t.id, categoria: t.categoria },
      }),
  );

  const dimensiones = (await embeddings.embedQuery("prueba")).length;
  console.log(`📐 El modelo genera vectores de ${dimensiones} dimensiones`);

  // Recrear la colección para no duplicar puntos
  const client = new QdrantClient({ url });
  if ((await client.collectionExists(collectionName)).exists) {
    await client.deleteCollection(collectionName);
  }

  await QdrantVectorStore.fromDocuments(docs, embeddings, {
    url,
    collectionName,
    collectionConfig: { vectors: { size: dimensiones, distance: "Cosine" } },
  });

  console.log(`✅ ${docs.length} textos guardados en "${collectionName}"`);
}

async function buscar(consulta: string, categoria?: string) {
  const UMBRAL = 0.6;
  const vectorStore = await QdrantVectorStore.fromExistingCollection(
    embeddings,
    {
      url,
      collectionName,
    },
  );

  const filtro = categoria
    ? { must: [{ key: "metadata.categoria", match: { value: categoria } }] }
    : undefined;

  const resultados = await vectorStore.similaritySearchWithScore(
    consulta,
    3,
    filtro,
  );

  console.log(
    `\n🔎 "${consulta}"${categoria ? ` [filtro: ${categoria}]` : ""}`,
  );

  const relevantes = resultados.filter(([, score]) => score >= UMBRAL);
  if (relevantes.length === 0) {
    console.log(` Sin resultados relevantes (ninguno supera ${UMBRAL})`);
    return;
  }
  relevantes.forEach(([doc, score], i) => {
    console.log(
      `  ${i + 1}. (${score.toFixed(4)}) [${doc.metadata.categoria}] ${doc.pageContent}`,
    );
  });
}

async function main() {
  const [modo, consulta, categoria] = process.argv.slice(2);

  if (modo === "ingest") {
    await ingestar();
  } else if (modo === "search" && consulta) {
    await buscar(consulta, categoria);
  } else {
    console.log(
      'Uso:\n  npx tsx src/index.ts ingest\n  npx tsx src/index.ts search "consulta" [categoria]',
    );
  }
}

main().catch((error) => {
  console.log("❌ Error:", error.message);
});
