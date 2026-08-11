# Plataforma de curso con certificado

Sitio privado de curso en línea: módulos, lecciones (video / texto / evaluación),
barra de progreso y certificado descargable en PDF, PNG e imprimible, con link
público de verificación. Acceso sin cuentas: cada alumno recibe un link único.

Construido con **Next.js** + **Supabase**, pensado para desplegarse gratis en
**Vercel**.

---

## 1. Estructura del proyecto

```
app/
  c/[token]/          → el curso que ve el alumno (por su link privado)
  certificado/[folio] → página pública para verificar/descargar un certificado
  api/progress         → guarda avance y resultados de evaluaciones
  api/certificate       → valida requisitos y emite el certificado
  api/certificate/pdf   → genera el PDF
  api/certificate/png   → genera el PNG
components/            → piezas reutilizables (ProgressBar, QuizLesson, etc.)
lib/content/courseBuilder.ts → funciones para publicar cursos e inscribir alumnos
content/courses/       → AQUÍ se agregan los cursos nuevos (solo contenido)
supabase/schema.sql    → esquema de base de datos, se corre una vez
scripts/seed.ts        → publica los cursos definidos en content/courses
```

## 2. Cómo agregar un curso nuevo (sin programar)

1. Copia `content/courses/curso-ejemplo.ts` y ponle otro nombre, por ejemplo
   `content/courses/manejo-del-estres.ts`.
2. Cambia `slug`, `titulo`, `descripcion` y la lista de `modulos` →
   `lecciones`. Cada lección es de tipo `video`, `texto` o `evaluacion`, con
   su contenido correspondiente (ver los ejemplos del archivo).
3. Ábrelo en `scripts/seed.ts`, impórtalo y agrégalo al arreglo `cursos`.
4. Corre `npm run seed`. Listo — el curso ya existe en la base de datos, con
   sus módulos, lecciones y evaluaciones, sin tocar ningún componente.

Para agregar más módulos o lecciones a un curso que ya existe: edita su
archivo de contenido y vuelve a correr `npm run seed` (es seguro, no duplica
ni borra el progreso de los alumnos).

## 3. Cómo inscribir a un alumno (generar su link privado)

Dentro de `scripts/seed.ts` hay un ejemplo comentado. También puedes crear un
script chico aparte, por ejemplo `scripts/inscribir.ts`:

```ts
import 'dotenv/config';
import { inscribirAlumno } from '../lib/content/courseBuilder';

inscribirAlumno('curso-de-ejemplo', 'Juan Pérez', 'juan@correo.com').then((i) =>
  console.log('Link del alumno:', i.link)
);
```

Y correrlo con `npx tsx scripts/inscribir.ts`. Te da algo como
`/c/8f2a91c3b7d04e6f` — el link completo sería
`https://tu-dominio.vercel.app/c/8f2a91c3b7d04e6f`. Ese es el link que le
mandas al alumno (por WhatsApp o correo). Nadie más puede ver su progreso sin
ese link exacto.

## 4. Puesta en marcha (gratis)

### 4.1 Supabase (base de datos, gratis)
1. Crea una cuenta en [supabase.com](https://supabase.com) (con GitHub).
2. Crea un proyecto nuevo.
3. Ve a **SQL Editor** → pega el contenido de `supabase/schema.sql` → Run.
4. Ve a **Project Settings → API** y copia:
   - `Project URL` → será tu `SUPABASE_URL`
   - `service_role` key (no la `anon`) → será tu `SUPABASE_SERVICE_ROLE_KEY`

   ⚠️ La `service_role` key tiene permisos totales — nunca la pongas en
   código que corra en el navegador. En este proyecto solo se usa del lado
   del servidor (`lib/supabase/server.ts`), así que está segura.

### 4.2 Local (para probar en tu máquina)
```bash
npm install
cp .env.example .env.local   # y pega ahí tus valores de Supabase
npm run seed                  # publica el curso de ejemplo
npm run dev                   # abre http://localhost:3000
```

Para probarlo como alumno, genera un link con el script de inscripción
(paso 3) y ábrelo, ej. `http://localhost:3000/c/xxxxxxxx`.

### 4.3 Vercel (hosting gratis)
1. Sube este proyecto a un repositorio de GitHub.
2. En [vercel.com](https://vercel.com), **Add New Project** → importa el
   repositorio.
3. En **Environment Variables** agrega `SUPABASE_URL` y
   `SUPABASE_SERVICE_ROLE_KEY` (los mismos valores del `.env.local`).
4. Deploy. Tu sitio queda en `tu-proyecto.vercel.app` — gratis, con HTTPS.
5. Para publicar cursos en producción corre `npm run seed` desde tu máquina
   apuntando a las variables de producción, o agrega un pequeño endpoint
   protegido si prefieres hacerlo sin terminal (te lo puedo armar después).

## 5. Seguridad del acceso privado

- No hay contraseñas: el "token" en la URL (`/c/xxxxxxxx`) funciona como
  llave — es un valor aleatorio de 16 caracteres, imposible de adivinar.
- Row Level Security está activo en todas las tablas de Supabase y sin
  políticas públicas: solo el servidor de Next.js (con la `service_role`
  key) puede leer o escribir datos. El navegador del alumno nunca toca
  Supabase directamente.
- El link del certificado (`/certificado/FOLIO`) es intencionalmente
  público para que se pueda compartir y verificar, como en LinkedIn
  Learning o Coursera — pero no expone el progreso ni datos del curso.

## 6. Qué sigue

- Cuando tengas los cursos reales, seguimos afinando el diseño visual
  (colores, logo, tipografía) para que combine con la marca del cliente.
- Si quieres evitar la terminal para inscribir alumnos o publicar cursos,
  puedo armar un mini panel protegido con contraseña dentro del mismo
  proyecto.
- Si más adelante quieres videos propios (no de YouTube), se puede agregar
  Supabase Storage o Mux sin cambiar la estructura de lecciones.
