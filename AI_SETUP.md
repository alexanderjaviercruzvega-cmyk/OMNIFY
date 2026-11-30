# Configuración de AI Center (Fase 8)

AI Center ejecuta las llamadas a modelos de IA exclusivamente desde el servidor
(`/api/ai`) validando primero la sesión autenticada del usuario. Las claves API
**nunca** se exponen al navegador (por eso no llevan el prefijo `NEXT_PUBLIC_`).

## Opción 1: Google Gemini (recomendada)

1. Crea una clave en [Google AI Studio](https://aistudio.google.com/apikey).
2. Agrégala en `.env.local` (en la raíz del proyecto):

```env
GEMINI_API_KEY=tu-clave-de-gemini
# Opcional (por defecto usa gemini-2.5-flash):
GEMINI_MODEL=gemini-2.5-flash
```

3. Reinicia `npm run dev`.

## Opción 2: OpenAI o proveedor compatible

```env
OPENAI_API_KEY=sk-...
# Opcionales:
OPENAI_MODEL=gpt-4o-mini
OPENAI_BASE_URL=https://api.openai.com/v1
AI_PROVIDER=openai
```

## Despliegue en Vercel

1. Abre **Vercel → Project Settings → Environment Variables**.
2. Agrega `GEMINI_API_KEY` (u `OPENAI_API_KEY`) para el entorno **Production**.
3. Haz **Redeploy** para que las funciones de servidor carguen la clave.
4. Al entrar a cualquier herramienta de **AI Center**, verás la insignia verde
   con el proveedor y modelo conectados.
