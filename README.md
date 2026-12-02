# Álgebra ESO · Release para GitHub Pages

Esta carpeta (`releases/`) contiene los archivos estáticos listos para subir a GitHub y publicar con **GitHub Pages**.

## Cómo subirlo a GitHub (primera vez)
1. Crea un repositorio nuevo en GitHub (por ejemplo `algebra-eso`).
2. Sube el contenido de esta carpeta `releases/` a la rama `main` (o sube todo el proyecto y configura GitHub Pages).
3. En tu repositorio de GitHub ve a **Settings → Pages**:
   - **Source**: `Deploy from a branch`
   - **Branch**: `main` y carpeta `/ (root)` (si subiste solo el contenido de `releases/`) o `/docs` si lo renombras.
4. Guarda los cambios y en 1 minuto tendrás tu web online lista para tus alumnos.

## Cómo actualizar cuando hagamos cambios
Ejecuta desde la raíz del proyecto:
```bash
./release.sh
```
Esto copiará automáticamente los archivos actualizados desde `src/` a `releases/`. Después haz `git add . && git commit -m "Actualización" && git push`.
