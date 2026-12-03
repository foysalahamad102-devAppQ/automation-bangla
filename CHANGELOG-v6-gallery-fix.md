# CHANGELOG — v6 গ্যালারি-সেভ ঠিক করা (2026-12-03)

## সমস্যা (Foysal-এর রিপোর্ট, 2026-12-03 ~20:08)
ভিডিও তৈরি হয়, কিন্তু "ভিডিও ডাউনলোড" চাপলে কিছুই দেখায় না — "ডাউনলোড হয়েছে"
না, "ফেইলড" না; ভিডিও গ্যালারিতেও যায় না।

## মূল কারণ — দুটো বাগ, দুটোই v5-এ ছিল
1. **`safeName()` কোথাও লেখা ছিল না।** ডাউনলোড বোতামের হ্যান্ডলার
   `saveFile(safeName(...))` ডাকতেই `ReferenceError` হতো — চাপ দিলে আক্ষরিক
   অর্থে কিছুই হতো না, কোনো মেসেজও না। (একই বাগে JSON ডাউনলোড বোতামও ভাঙা ছিল।)
   আর `lastBlob` না থাকলে হ্যান্ডলার `if(lastBlob)`-এ চুপচাপ ফিরে আসত।
2. **গ্যালারিতে সেভের পথই ছিল না।** `saveFile()` 'CACHE' (অ্যাপের নিজের
   প্রাইভেট ক্যাশ, গ্যালারি দেখে না)-এ লিখে শুধু Share শিট খুলত। ভিডিও নিজে
   থেকে গ্যালারিতে যেত না। আর `Filesystem` দিয়ে public ফোল্ডারে লেখা
   targetSdk 34-এ চলেও না (নিচে যাচাই দেখুন) — তাই Share শিট ছাড়া উপায় ছিল না।

## যা বদলানো হয়েছে (additive only — কিছু মোছা/বদলানো হয়নি)
### `www/index.html` (২৮২,৯৮৫ → ২৮৮,৮৫১ বাইট)
- লাইন ১৮৮: `#result`-এ "শেয়ার করুন" বোতাম (`#bShareVideo`) যোগ — আগের
  "ভিডিও ডাউনলোড" বোতাম হুবহু আছে।
- লাইন ৩৬১৮–৩৬৯৯: নতুন v6 ব্লক (পুরনো `saveFile()` লাইন ৩৫৯০ ছোঁয়া হয়নি):
  - `safeName()` (লাইন ৩৬৩০) — নতুন লেখা; ফাইলের নামে `\/:*?"<>|` বাদ দিয়ে
    স্পেস `-` করে, সর্বোচ্চ ৬০ অক্ষর। এতে JSON ডাউনলোডও আবার চলবে।
  - `downloadVideoToGallery()` (লাইন ৩৬৪৯) — "ভিডিও ডাউনলোড" বোতামের নতুন
    হ্যান্ডলার। ভিডিও না থাকলে মেসেজ: "আগে ‘ভিডিও তৈরি করো’ চাপুন — এখনো
    কোনো ভিডিও তৈরি হয়নি।" — আর কখনো চুপচাপ চাপ নয়।
  - গ্যালারি পথ: Blob → `Filesystem` দিয়ে CACHE-এ লেখা (আগের মতোই চলে) →
    নেটিভ `GallerySaver.saveVideo()` → Android **MediaStore**,
    `Movies/Automation Bangla/<নাম>-<সময়>.mp4`। সফল হলে:
    "গ্যালারিতে সেভ হয়েছে: <নাম> (Movies/Automation Bangla)"; না হলে কারণসহ
    "সেভ হয়নি — ..."। শেষে CACHE-এর অস্থায়ী ফাইল মুছে ফেলা হয়।
  - প্লাগইন না থাকলে (পুরনো অ্যাপ): "গ্যালারিতে সরাসরি সেভ হচ্ছে না — অ্যাপটি
    আপডেট করুন, অথবা ‘শেয়ার করুন’ দিয়ে সেভ করুন।" ব্রাউজার প্রিভিউতে আগের
    anchor ডাউনলোড চলে ("ডাউনলোড শুরু হয়েছে")।
  - `shareVideo()` (লাইন ৩৬৯৪) — "শেয়ার করুন" বোতাম; আগের `saveFile()` পথই
    (CACHE + Share শিট), কিছু বদলানো হয়নি।
- লাইসেন্স / Firebase / অ্যাডমিন / আপডেট সিস্টেম / firestore.rules /
  firebase-config.js / docs/ — ছোঁয়া হয়নি।

### নতুন: `android/app/src/main/java/com/automationbangla/app/GallerySaverPlugin.java`
- ছোট Capacitor প্লাগইন (`@CapacitorPlugin(name="GallerySaver")`,
  মেথড `saveVideo`)। CACHE-এর ফাইল `InputStream` দিয়ে পড়ে 8 KB বাফারে
  MediaStore-এ কপি করে — বড় ভিডিও base64-এ পাঠানো হয় না (মেমরি বাঁচে)।
- API 29+: `RELATIVE_PATH = Movies/Automation Bangla`, `IS_PENDING` দিয়ে লেখা;
  API 29-এর নিচে ওই দুই কলাম ছাড়াই MediaStore-এ যায় (তখন ডিফল্ট Movies
  ফোল্ডারে)। MediaStore-এ নিজের ফাইল লিখতে কোনো permission লাগে না।
- নোট: `registerPlugin` ছাড়া JS থেকে প্লাগইন ডাকা যায় না — তাই MainActivity-ও
  বদলাতে হয়েছে (নিচে)।

### নতুন (লোকাল কপি): `android/app/src/main/java/com/automationbangla/app/MainActivity.java`
- workflow-এর "Keep screen on" ভার্সন হুবহু আছে (`FLAG_KEEP_SCREEN_ON`),
  শুধু `super.onCreate()`-এর আগে `registerPlugin(GallerySaverPlugin.class);`
  যোগ হয়েছে।

## ⚠️ বিল্ডে বসাতে যা করতেই হবে (নইলে প্লাগইন APK-তে যাবে না)
workflow প্রতিবার `npx cap add android` দিয়ে `android/` নতুন করে বানায়, আর
MainActivity.java heredoc দিয়ে লেখে। তাই উপরের দুই `.java` ফাইল একা commit
করলে বিল্ডে যাবে না — `build-apk.yml`-এর "Keep screen on" ধাপটিকে এই ধাপ
দিয়ে বদলাতে হবে (নাম একই রাখা হয়েছে, শুধু ভেতরে দুই ফাইল লেখা যোগ হয়েছে):

```yaml
      - name: Keep screen on while the app is open (needed while recording)
        run: |
          mkdir -p android/app/src/main/java/com/automationbangla/app
          cat > android/app/src/main/java/com/automationbangla/app/GallerySaverPlugin.java <<'JAVA'
          package com.automationbangla.app;

          import android.content.ContentResolver;
          import android.content.ContentValues;
          import android.net.Uri;
          import android.os.Build;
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

          @CapacitorPlugin(name = "GallerySaver")
          public class GallerySaverPlugin extends Plugin {
              @PluginMethod
              public void saveVideo(PluginCall call) {
                  String filePath = call.getString("filePath");
                  String fileName = call.getString("fileName", "automation-bangla-video.mp4");
                  String mimeType = call.getString("mimeType", "video/mp4");
                  String relativePath = call.getString("relativePath", "Movies/Automation Bangla");
                  if (filePath == null || filePath.isEmpty()) { call.reject("ফাইল পাওয়া যায়নি"); return; }
                  InputStream in = null;
                  try {
                      in = openInput(filePath);
                      if (in == null) { call.reject("ফাইল খোলা যায়নি"); return; }
                      ContentValues values = new ContentValues();
                      values.put(MediaStore.Video.Media.DISPLAY_NAME, fileName);
                      values.put(MediaStore.Video.Media.MIME_TYPE, mimeType);
                      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                          values.put(MediaStore.Video.Media.RELATIVE_PATH, relativePath);
                          values.put(MediaStore.Video.Media.IS_PENDING, 1);
                      }
                      ContentResolver resolver = getContext().getContentResolver();
                      Uri uri = resolver.insert(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, values);
                      if (uri == null) { call.reject("গ্যালারিতে সেভ করা যায়নি"); return; }
                      OutputStream out = null;
                      try {
                          out = resolver.openOutputStream(uri);
                          if (out == null) { resolver.delete(uri, null, null); call.reject("গ্যালারিতে সেভ করা যায়নি"); return; }
                          byte[] buf = new byte[8192];
                          int n;
                          while ((n = in.read(buf)) != -1) { out.write(buf, 0, n); }
                          out.flush();
                      } finally { if (out != null) { try { out.close(); } catch (Exception ignored) {} } }
                      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                          ContentValues done = new ContentValues();
                          done.put(MediaStore.Video.Media.IS_PENDING, 0);
                          resolver.update(uri, done, null, null);
                      }
                      JSObject ret = new JSObject();
                      ret.put("uri", uri.toString());
                      ret.put("fileName", fileName);
                      ret.put("relativePath", relativePath);
                      call.resolve(ret);
                  } catch (Exception e) {
                      call.reject("গ্যালারিতে সেভ করা যায়নি: " + (e.getMessage() != null ? e.getMessage() : "অজানা ত্রুটি"));
                  } finally { if (in != null) { try { in.close(); } catch (Exception ignored) {} } }
              }
              private InputStream openInput(String filePath) throws Exception {
                  Uri u = Uri.parse(filePath);
                  String scheme = u.getScheme();
                  if (scheme == null || "file".equals(scheme)) {
                      String p = (scheme == null) ? filePath : u.getPath();
                      return new FileInputStream(new File(p));
                  }
                  return getContext().getContentResolver().openInputStream(u);
              }
          }
          JAVA
          cat > android/app/src/main/java/com/automationbangla/app/MainActivity.java <<'JAVA'
          package com.automationbangla.app;

          import android.os.Bundle;
          import android.view.WindowManager;
          import com.getcapacitor.BridgeActivity;

          public class MainActivity extends BridgeActivity {
            @Override
            public void onCreate(Bundle savedInstanceState) {
              registerPlugin(GallerySaverPlugin.class);
              super.onCreate(savedInstanceState);
              getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            }
          }
          JAVA
```

(দুই ফাইলের পুরো সোর্স রিপোতেও আছে — `android/app/src/main/java/
com/automationbangla/app/` — উপরেটা তারই হুবহু কপি, যাতে workflow ধাপ থেকে
মিলিয়ে দেখা যায়।)

## যাচাই — আসল সোর্স থেকে (অনুমান নয়)
- **targetSdk 34** — `@capacitor/cli@6.2.0`-এর `android-template.tar.gz`-এর
  `variables.gradle`: `minSdkVersion = 22, compileSdkVersion = 34,
  targetSdkVersion = 34`। (GitHub raw/API এখান থেকে খোলা যায়নি — 404/403 —
  তাই npm থেকে আসল প্যাকেজ নামিয়ে যাচাই করা হয়েছে।)
- **Filesystem দিয়ে public ফোল্ডারে লেখা যায় না** — `@capacitor/filesystem@6.0.2`-এর
  `Filesystem.java`: `writeFile` সরাসরি `FileOutputStream`; `EXTERNAL_STORAGE`
  = `Environment.getExternalStorageDirectory()`। targetSdk 34-এ scoped storage
  এটা আটকায় (EACCES)। MediaStore-ই সঠিক পথ — একই কথা Capgo/dev.to-র
  scoped-storage গাইডেও আছে।
- **Plugin নিবন্ধন** — `@capacitor/android@6.2.0`-এর `BridgeActivity.java`:
  `registerPlugin(Class)` আছে (লাইন ৫৪), `bridgeBuilder` ফিল্ড হিসেবে তৈরি
  থাকে, `onCreate` → `load()`-এ bridge বানানো হয় — তাই `registerPlugin`
  `super.onCreate()`-এর আগে ডাকাই সঠিক পদ্ধতি।
- **Java API** — `Plugin.getContext()`, `PluginCall.resolve(JSObject)` /
  `reject(String)` / `getString(name, default)`, `@CapacitorPlugin(name=...)`,
  `@PluginMethod` — সব @capacitor/android 6.2.0-এর সোর্সে মিলিয়ে দেখা হয়েছে।

## পরীক্ষা (Playwright + headless Chromium, `/tmp/v6test/run.js`) — ২৪/২৪ PASS
- `node --check` (inline `<script>` বের করে) — OK।
- G1: ভিডিও না বানিয়ে "ডাউনলোড" চাপলে "আগে ‘ভিডিও তৈরি করো’ চাপুন…" (err) — PASS।
- G1b: ভিডিও না থাকলে "শেয়ার করুন" চাপলেও একই মেসেজ — PASS।
- G2: ২ সে.-র ভিডিও বানিয়ে ডাউনলোড — "গ্যালারিতে সেভ হয়েছে:
  পরীক্ষা-ভিডিও-<সময়>.mp4 (Movies/Automation Bangla)"; mock `GallerySaver`
  একবার ডাকা হয়েছে, `relativePath="Movies/Automation Bangla"`,
  `mimeType="video/mp4"`, `filePath` CACHE uri, অস্থায়ী ফাইল মুছে ফেলা হয়েছে — PASS।
- G3: "শেয়ার করুন" — আগের Share শিট পথ চলে (`files:[cache-uri]`) — PASS।
- G3b: JSON ডাউনলোডও চলে (safeName বাগের সাইড-বেনিফিট) — PASS।
- G4: Capacitor ছাড়া ব্রাউজারে anchor fallback — "ডাউনলোড শুরু হয়েছে" — PASS।
- G5: পুরনো v1 JSON (`bismillah-motion-graphics.json`) — ৬টি দৃশ্য, ৩০ সেকেন্ড,
  warning নেই, ফ্রেমে কনটেন্ট আছে — PASS।
- G6: প্লাগইন নেই (পুরনো অ্যাপ) — "গ্যালারিতে সরাসরি সেভ হচ্ছে না — অ্যাপটি
  আপডেট করুন, অথবা ‘শেয়ার করুন’ দিয়ে সেভ করুন।" — PASS।
- তিন রানেই console/page error ০ (স্যান্ডবক্সে ইন্টারনেট নেই বলে Google Fonts ও
  Firebase CDN-এর `ERR_TUNNEL_CONNECTION_FAILED` আর `favicon.ico` 404 বাদ
  দেওয়া হয়েছে — v2 রিপোর্টের মতোই পরিবেশের সীমা, অ্যাপের এরর নয়)।

## যা পরীক্ষা হয়নি — ফোনে পরীক্ষা করতেই হবে
- **আসল ফোনে গ্যালারি সেভ** — এখানে আসল ফোন নেই; MediaStore পথটি mock দিয়ে
  যাচাই হয়েছে, কিন্তু আসল Android-এ ফাইল গ্যালারিতে দেখা যায় কিনা সেটা
  Foysal-কে ফোনে দেখতে হবে। (Java কম্পাইলও এখানে যাচাই হয়নি — Android SDK
  নেই; সোর্স API মিলিয়ে দেখা হয়েছে, তবে `./gradlew assembleDebug`-ই আসল
  প্রমাণ দেবে।)
- ফোনে পরীক্ষার ধাপ: (1) v6 APK ইনস্টল করুন; (2) ছোট ভিডিও বানান (২–৫ সে.);
  (3) "ভিডিও ডাউনলোড" চাপুন → "গ্যালারিতে সেভ হয়েছে: <নাম>
  (Movies/Automation Bangla)" দেখাবে; (4) ফোনের Gallery/Photos অ্যাপ খুলে
  "Automation Bangla" অ্যালবামে ভিডিওটি আছে কিনা দেখুন; (5) "শেয়ার করুন"
  চাপলে আগের মতো Share শিট খুলবে কিনা দেখুন; (6) ভিডিও না বানিয়ে ডাউনলোড
  চাপলে "আগে ‘ভিডিও তৈরি করো’ চাপুন" দেখায় কিনা দেখুন।
- v6-এ version bump হবে (bump স্ক্রিপ্ট নিজে করবে) — Firestore `app/version`
  আর APK ফিঙ্গারপ্রিন্ট (F6:04…) বিল্ডের পর যাচাই করতে হবে।

## নোট
- এই কাজে v4 এক্সটেনশন (SECTION 15, Foysal 2026-12-03 ~20:16-এ পাঠিয়েছেন)
  বসানো হয়নি — সেটা আলাদা কাজ; MEMORY.md অনুযায়ী গ্যালারি-ঠিকের পর v4
  বসিয়ে দুটো মিলিয়ে v6 বিল্ড হবে। এই ফিক্স v4-এর সাথে সংঘাত করে না
  (আলাদা জায়গা: ডাউনলোড/নেটিভ প্লাগইন বনাম ক্যাটালগ/রেজিস্ট্রি)।
- Commit/push/build করা হয়নি — নির্দেশ অনুযায়ী বাবা এজেন্ট করবে।
