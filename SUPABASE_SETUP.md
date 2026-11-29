# Configuración de cuentas con Supabase

OMNIFY usa Supabase Auth para registro, confirmación de correo, inicio y cierre
de sesión, recuperación de contraseña y actualización del perfil.

## 1. Crear el proyecto

1. Crea un proyecto en [supabase.com](https://supabase.com).
2. En **Project Settings → API**, copia la URL del proyecto y su clave
   publicable (o la clave `anon` heredada).
3. En la raíz de `C:\Users\TUF\OMNIFY`, copia `.env.example` como `.env.local`
   y reemplaza los valores de ejemplo:

```env
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-clave-publicable-o-anon
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

No pongas una clave `service_role` en estas variables. No la compartas ni la
subas a Git. `.env.local` está excluido por `.gitignore`.

4. Reinicia `npm run dev` después de cambiar las variables.

## 2. Configurar correo y redirecciones

En **Authentication → URL Configuration**:

- Para desarrollo, establece `http://localhost:3000` como **Site URL**.
- Añade `http://localhost:3000/auth/callback` a **Redirect URLs**.
- Para producción, añade también `https://TU-DOMINIO/auth/callback` y configura
  `NEXT_PUBLIC_SITE_URL` con el dominio publicado.

En **Authentication → Providers → Email**, habilita el proveedor Email. La
confirmación de correo puede permanecer habilitada; OMNIFY muestra un aviso
para revisar el correo cuando Supabase requiera esa confirmación.

## 3. Flujos incluidos

- `/register`: crea la cuenta y guarda el nombre en los metadatos del usuario.
- `/login`: inicia sesión y vuelve a la ruta privada solicitada.
- `/forgot-password`: envía un enlace de recuperación sin revelar si el correo
  está registrado.
- `/auth/callback` y `/reset-password`: validan el enlace y actualizan la clave.
- `/profile`: permite actualizar el nombre y consultar el correo de la cuenta.
- El menú de cuenta permite cerrar sesión.
- Middleware más layout de servidor protegen el dashboard, las secciones,
  Configuración y Perfil.

El perfil básico se guarda en los metadatos de Supabase Auth; no requiere una
tabla adicional. Las páginas privadas requieren que las variables de Supabase
estén configuradas.

## 4. Base de datos y archivos de My Workspace (Fase 6)

Para guardar proyectos, tareas, notas, calendario, carpetas, archivos y
favoritos en la nube asociados a cada usuario:

1. En Supabase, abre **SQL Editor → New query**.
2. Copia y pega el contenido completo de `supabase/workspace_schema.sql`.
3. Haz clic en **Run**.

Esto crea las 7 tablas privadas con **Row Level Security (RLS)** (cada usuario
solo puede ver y editar sus propios registros) y el bucket privado
`workspace-files` en **Supabase Storage**.

## 5. Despliegue

En Vercel, agrega las mismas variables en **Project → Settings → Environment
Variables** para los entornos que vayas a publicar. Actualiza `NEXT_PUBLIC_SITE_URL`
con la URL HTTPS de producción y agrega su callback a **Redirect URLs** en
Supabase.
