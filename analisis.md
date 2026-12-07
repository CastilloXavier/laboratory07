# Analisis del buscador semantico

Datos del experimento 30 textos cortos de tematicos ( tecnologia, deportes, cocina, salud, viajes, y naturaleza), vectorizados con el modelo embed. El modelo genera vectores de 1024 dimensiones, que se guardarn en coleccion de Qdrant, con distancia coseno.

## 1. Que diferencia hay entre una busqueda semantica y una busqueda por palabras clave?

Una busqueda por palabras clave compara el texto. Si el documento expresa la misma idea con otras palabras, no lo encuentra.

Una busqueda semantica comprara el significado de las palabras, tanto la consulta como el documento se convierten en vectores y se comparan. Si el documento expresa la misma idea con otras palabras, lo encuentra.

Ejemplo de este laboratorio:

| Consulta                                     | Resultado principal                                                | Puntuación |
| -------------------------------------------- | ------------------------------------------------------------------ | ---------- |
| "consejos para descansar mejor por la noche" | _"Dormir entre siete y nueve horas cada noche mejora la memoria…"_ | 0.666      |

## 2.Por que debemos utilizar el mismo modelo para vectorizar los textos y las consultas?

Cada modelo de embeddings construye **su propio espacio vectorial**, ambos deben representarse en el mismo espacio vectorial para que la comparación entre ellos tenga sentido.
Un modelo de embeddings transforma un texto en un vector numérico que representa su significado semántico.Un modelo de embeddings transforma un texto en un vector numérico que representa su significado semántico.

En el código esto se garantiza creando **una sola instancia** de `OpenAIEmbeddings` (leyendo el modelo de la variable de entorno `EMBEDDING_MODEL`), que se usa tanto en la ingesta (`fromDocuments`) como en la búsqueda (`similaritySearchWithScore`). Si en el futuro se cambia de modelo, hay que **revectorizar toda la colección**.

## 3. Como podemos evitar devolver resultados irrelevantes?

Umbral de puntuacion. Descartar los resultados con una similitud por debajo de un umbral.

| Tipo de consulta                                              | Rango de la mejor puntuación |
| ------------------------------------------------------------- | ---------------------------- |
| Relevante ("descansar por la noche", "cuidado de la batería") | 0.61 – 0.67                  |
| Sin relación ("hipoteca")                                     | 0.56                         |

**b) Filtrar por metadatos.** Si el usuario indica la temática, limitar la búsqueda con un filtro de Qdrant sobre la categoría reduce el ruido de otros temas.
