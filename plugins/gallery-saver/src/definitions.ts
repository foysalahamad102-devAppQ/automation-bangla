export interface SaveVideoOptions {
  /** App-cache file path or URI of the video to copy (as returned by Filesystem.writeFile). */
  filePath: string;
  /** File name shown in the gallery, e.g. my-title-1733....webm */
  fileName: string;
  /** e.g. video/mp4 or video/webm */
  mimeType: string;
  /** Gallery folder relative to shared storage, e.g. "Movies/Automation Bangla". */
  relativePath?: string;
  /** Older callers may pass the cache file as "path" instead of "filePath". */
  path?: string;
}

export interface SaveVideoResult {
  /** MediaStore content URI of the saved video. */
  uri: string;
}

export interface GallerySaverPlugin {
  saveVideo(options: SaveVideoOptions): Promise<SaveVideoResult>;
}
