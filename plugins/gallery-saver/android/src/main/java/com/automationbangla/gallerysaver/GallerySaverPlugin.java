package com.automationbangla.gallerysaver;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileInputStream;
import java.io.InputStream;
import java.io.OutputStream;

/**
 * GallerySaver — saves a video file into the phone gallery via MediaStore.
 *
 * Called from www/index.html as
 *   saveVideo({filePath, fileName, mimeType, relativePath})
 * where filePath is the app-cache file (as returned by Filesystem.writeFile)
 * and relativePath is the gallery folder, e.g. "Movies/Automation Bangla".
 *
 * The video appears in the gallery immediately. No storage permission is
 * needed on Android 10+ (the app may always write its own MediaStore
 * entries). On Android 9 and below the insert needs WRITE_EXTERNAL_STORAGE;
 * when that permission is missing the insert throws SecurityException and
 * this method rejects, so the JavaScript side can show the "update the app
 * / use Share" message instead.
 */
@CapacitorPlugin(name = "GallerySaver")
public class GallerySaverPlugin extends Plugin {

    @PluginMethod
    public void saveVideo(PluginCall call) {
        // The app calls saveVideo({filePath, fileName, mimeType, relativePath});
        // "path" is accepted as a fallback for older callers.
        String path = call.getString("filePath");
        if (path == null || path.isEmpty()) {
            path = call.getString("path");
        }
        String fileName = call.getString("fileName");
        String mimeType = call.getString("mimeType", "video/mp4");
        String relativePath = call.getString("relativePath", "Movies/Automation Bangla");
        if (relativePath == null || relativePath.isEmpty()) {
            relativePath = "Movies/Automation Bangla";
        }
        while (relativePath.startsWith("/")) {
            relativePath = relativePath.substring(1);
        }
        if (path == null || path.isEmpty() || fileName == null || fileName.isEmpty()) {
            call.reject("path বা fileName দেওয়া হয়নি");
            return;
        }
        try {
            ContentResolver resolver = getContext().getContentResolver();
            ContentValues values = new ContentValues();
            values.put(MediaStore.Video.Media.DISPLAY_NAME, fileName);
            values.put(MediaStore.Video.Media.MIME_TYPE, mimeType);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                values.put(MediaStore.Video.Media.RELATIVE_PATH, relativePath);
                values.put(MediaStore.Video.Media.IS_PENDING, 1);
            } else {
                // Android 9 and below: no RELATIVE_PATH — set the full file path instead.
                File dir = new File(Environment.getExternalStorageDirectory(), relativePath);
                if (!dir.exists()) {
                    dir.mkdirs();
                }
                values.put(MediaStore.Video.Media.DATA,
                        new File(dir, fileName).getAbsolutePath());
            }
            Uri itemUri;
            try {
                itemUri = resolver.insert(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, values);
            } catch (SecurityException se) {
                call.reject("গ্যালারিতে লেখার অনুমতি নেই", se);
                return;
            }
            if (itemUri == null) {
                call.reject("গ্যালারিতে ফাইল তৈরি করা যায়নি");
                return;
            }
            try (
                InputStream in = openInput(path, resolver);
                OutputStream out = resolver.openOutputStream(itemUri)
            ) {
                if (out == null) {
                    resolver.delete(itemUri, null, null);
                    call.reject("গ্যালারিতে লেখা যায়নি");
                    return;
                }
                byte[] buf = new byte[8192];
                int n;
                while ((n = in.read(buf)) != -1) {
                    out.write(buf, 0, n);
                }
                out.flush();
            } catch (Exception e) {
                // Partial copy — remove the broken gallery entry.
                resolver.delete(itemUri, null, null);
                throw e;
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ContentValues done = new ContentValues();
                done.put(MediaStore.Video.Media.IS_PENDING, 0);
                resolver.update(itemUri, done, null, null);
            }
            JSObject ret = new JSObject();
            ret.put("uri", itemUri.toString());
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("গ্যালারিতে সেভ করা যায়নি", e);
        }
    }

    private InputStream openInput(String path, ContentResolver resolver) throws Exception {
        if (path.startsWith("content://")) {
            InputStream in = resolver.openInputStream(Uri.parse(path));
            if (in == null) {
                throw new java.io.FileNotFoundException(path);
            }
            return in;
        }
        if (path.startsWith("file://")) {
            path = path.substring("file://".length());
        }
        return new FileInputStream(new File(path));
    }
}
