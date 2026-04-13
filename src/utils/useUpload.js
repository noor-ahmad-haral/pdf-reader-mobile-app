import * as React from 'react';

function useUpload() {
  const [loading, setLoading] = React.useState(false);
  const upload = React.useCallback(async (input) => {
    try {
      setLoading(true);
      
      // Simulate remote upload by returning local URI
      if ("reactNativeAsset" in input && input.reactNativeAsset) {
        let asset = input.reactNativeAsset;
        
        return { 
          url: asset.uri, 
          mimeType: asset.mimeType || "application/pdf"
        };
      }
      
      throw new Error("Local mock upload doesn't support this input format yet.");
    } catch (uploadError) {
      return { error: uploadError.message || "Upload failed" };
    } finally {
      setLoading(false);
    }
  }, []);

  return [upload, { loading }];
}

export { useUpload };
export default useUpload;