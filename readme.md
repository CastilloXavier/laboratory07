# Laboratorio 07 · Buscador semántico con Qdrant

Buscador semántico que vectoriza 30 textos cortos con el modelo de embeddings `embed` de la academia, los guarda en Qdrant y permite buscarlos por significado, con filtro opcional por categoría.
No se usa el el RecursiveCharacterTextSplitter en este laboratorio, no hace falta trocear nada. El splitter sirve para documentos largos.

## Funcionalidades

- **Generar embeddings** de los textos con el modelo `embed` (vectores de 1024 dimensiones).
- **Almacenar** los vectores en una colección de Qdrant con similitud **coseno**, junto con el texto original y su categoría.
- **Buscar por significado**: devuelve los 3 textos más similares a una consulta y su puntuación.
- **Filtrar por categoría**: limita los resultados a una temática concreta.
- **Umbral de relevancia**: descarta los resultados con una puntuación inferior a 0.6.

## Requisitos

- [Node.js](https://nodejs.org/) 20 o superior
- [Docker](https://docs.docker.com/get-docker/)
- Credenciales de acceso al modelo de embeddings de la academia

## Puesta en marcha

### 1. Arrancar Qdrant

```bash
docker run -d --name qdrant -p 127.0.0.1:6333:6333 -v qdrant_storage:/qdrant/storage qdrant/qdrant
```

El dashboard queda disponible en http://localhost:6333/dashboard.

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar las variables de entorno

| Variable          | Descripción                                             |
| ----------------- | ------------------------------------------------------- |
| `API_KEY`         | Clave de la API de la academia                          |
| `BASE_URL`        | URL del endpoint de la academia (compatible con OpenAI) |
| `EMBEDDING_MODEL` | Modelo de embeddings (`embed`)                          |
| `QDRANT_URL`      | URL de Qdrant, por defecto `http://localhost:6333`      |

## Uso

### Cargar los textos en Qdrant

```bash
npx tsx src/index.ts ingest
```

Vectoriza los 30 textos de `src/text.json`, muestra el número de dimensiones del modelo y los guarda en la colección `textos_tematicos`. Si la colección ya existe, se borra y se vuelve a crear para no duplicar puntos.

```
📐 El modelo genera vectores de 1024 dimensiones
✅ 30 textos guardados en "textos_tematicos"
```

### Buscar

```bash
npx tsx src/index.ts search "consulta" [categoria]
```

Ejemplos:

```bash
# Búsqueda por significado
npx tsx src/index.ts search "consejos para descansar mejor por la noche"

# Búsqueda filtrada por categoría
npx tsx src/index.ts search "alimentación saludable" cocina

# Consulta sin relación con los textos
npx tsx src/index.ts search "requisitos para pedir una hipoteca"
```

Salida:

```
🔎 "consejos para descansar mejor por la noche"
  1. (0.6660) [salud] Dormir entre siete y nueve horas cada noche mejora la memoria, el estado de ánimo y el sistema inmunitario.
  ...
```

Categorías disponibles: `tecnologia`, `deportes`, `cocina`, `salud`, `viajes`, `naturaleza`.

## Conjunto de datos

`src/text.json` contiene 30 textos cortos, 5 por temática, sin datos personales. Cada entrada tiene este formato:

```json
{
  "id": 1,
  "categoria": "tecnologia",
  "texto": "Los ordenadores cuánticos utilizan cúbits..."
}
```

En Qdrant cada texto se guarda como un punto con:

- **vector**: embedding de 1024 dimensiones
- **payload**: `content` (texto original) y `metadata` (`id` y `categoria`)

## Estructura del proyecto

```
laboratorio07/
├── src/
│   ├── index.ts        # Ingesta y búsqueda
│   └── text.json       # Conjunto de datos (30 textos)
├── capturas/           # Dashboard de Qdrant y cinco búsquedas
├── analisis.md         # Respuestas a las preguntas del laboratorio
├── .env.example        # Plantilla de variables de entorno
├── package.json
└── README.md
```

## Tecnologías

- TypeScript + [tsx](https://github.com/privatenumber/tsx)
- [LangChain](https://js.langchain.com/) (`@langchain/openai`, `@langchain/qdrant`)
- [Qdrant](https://qdrant.tech/) como base de datos vectorial
- `dotenv` para las variables de entorno

## Generar el entregable

Con todo el trabajo commiteado:

```bash
git archive -o entrega.zip HEAD
```

El `.zip` solo incluye los ficheros versionados, así que excluye `node_modules/` y `.env`.
