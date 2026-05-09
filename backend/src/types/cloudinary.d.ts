declare module 'cloudinary' {
  export interface CloudinaryConfig {
    cloud_name?: string;
    api_key?: string;
    api_secret?: string;
  }

  export interface CloudinaryV2 {
    config(options: CloudinaryConfig): void;
    uploader: {
      upload_stream(
        options: any,
        callback: (error: any, result: any) => void
      ): NodeJS.ReadWriteStream;
      destroy(publicId: string): Promise<any>;
    };
  }

  export const v2: CloudinaryV2;
}
