package com.metroedu.core;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;

import java.io.File;
import java.io.FileNotFoundException;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Locale;

public class ApkFileProvider extends ContentProvider {
    @Override
    public boolean onCreate() {
        return true;
    }

    private static String extractRelPath(Uri uri) throws FileNotFoundException {
        if (uri == null) throw new FileNotFoundException("URI nula");
        String path = uri.getPath();
        if (path == null) throw new FileNotFoundException("Ruta vacía");
        if (path.startsWith("/")) path = path.substring(1);
        if (path.isEmpty() || path.contains("..") || path.contains("\\") || path.startsWith("/")) {
            throw new FileNotFoundException("Ruta no válida");
        }
        String lower = path.toLowerCase(Locale.ROOT);
        if (!(lower.endsWith(".pdf") || lower.endsWith(".webp") || lower.endsWith(".png")
                || lower.endsWith(".jpg") || lower.endsWith(".jpeg"))) {
            throw new FileNotFoundException("Tipo de archivo no permitido");
        }
        return path;
    }

    private File ensureCachedFile(String relPath) throws FileNotFoundException {
        Context ctx = getContext();
        if (ctx == null) throw new FileNotFoundException("Contexto no disponible");
        File baseDir = new File(ctx.getCacheDir(), "shared");
        File outFile = new File(baseDir, relPath);
        try {
            String baseCanonical = baseDir.getCanonicalPath() + File.separator;
            String outCanonical = outFile.getCanonicalPath();
            if (!outCanonical.startsWith(baseCanonical)) {
                throw new FileNotFoundException("Ruta fuera de caché");
            }
        } catch (IOException e) {
            throw new FileNotFoundException("No se pudo resolver la ruta");
        }
        if (outFile.exists() && outFile.length() > 0L) {
            return outFile;
        }
        File parent = outFile.getParentFile();
        if (parent != null && !parent.exists() && !parent.mkdirs()) {
            throw new FileNotFoundException("No se pudo crear directorio temporal");
        }
        try (InputStream in = ctx.getAssets().open("www/" + relPath);
             FileOutputStream out = new FileOutputStream(outFile)) {
            byte[] buf = new byte[16384];
            int n;
            while ((n = in.read(buf)) != -1) {
                out.write(buf, 0, n);
            }
            out.flush();
        } catch (IOException e) {
            if (outFile.exists()) {
                //noinspection ResultOfMethodCallIgnored
                outFile.delete();
            }
            throw new FileNotFoundException("No se pudo leer el recurso: " + relPath);
        }
        return outFile;
    }

    @Override
    public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        String relPath = extractRelPath(uri);
        File file = ensureCachedFile(relPath);
        return ParcelFileDescriptor.open(file, ParcelFileDescriptor.MODE_READ_ONLY);
    }

    @Override
    public String getType(Uri uri) {
        String path = uri != null ? uri.getPath() : null;
        if (path == null) return "application/octet-stream";
        String lower = path.toLowerCase(Locale.ROOT);
        if (lower.endsWith(".pdf")) return "application/pdf";
        if (lower.endsWith(".webp")) return "image/webp";
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
        return "application/octet-stream";
    }

    @Override
    public Cursor query(Uri uri, String[] projection, String selection, String[] selectionArgs, String sortOrder) {
        try {
            String relPath = extractRelPath(uri);
            File file = ensureCachedFile(relPath);
            String[] cols = projection != null ? projection
                    : new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
            MatrixCursor cursor = new MatrixCursor(cols, 1);
            Object[] row = new Object[cols.length];
            for (int i = 0; i < cols.length; i++) {
                if (OpenableColumns.DISPLAY_NAME.equals(cols[i])) {
                    row[i] = file.getName();
                } else if (OpenableColumns.SIZE.equals(cols[i])) {
                    row[i] = file.length();
                }
            }
            cursor.addRow(row);
            return cursor;
        } catch (FileNotFoundException e) {
            return null;
        }
    }

    @Override
    public Uri insert(Uri uri, ContentValues values) {
        throw new UnsupportedOperationException("Solo lectura");
    }

    @Override
    public int delete(Uri uri, String selection, String[] selectionArgs) {
        throw new UnsupportedOperationException("Solo lectura");
    }

    @Override
    public int update(Uri uri, ContentValues values, String selection, String[] selectionArgs) {
        throw new UnsupportedOperationException("Solo lectura");
    }
}
