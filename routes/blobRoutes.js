require("dotenv").config();
const { BlobServiceClient } = require("@azure/storage-blob");
const { DefaultAzureCredential } =require ("@azure/identity");
const express = require('express');
const router = express.Router();

const BLOB_ADDRESS = process.env.BLOB_ADDRESS;
const BLOB_CONTAINER = process.env.BLOB_CONTAINER;

if(!BLOB_ADDRESS){
            throw new Error('Missing required environment variables: BLOB_ADDRESS');
}
if(!BLOB_CONTAINER){
            throw new Error('Missing required environment variables: BLOB_ADDRESS');
}
const blobServiceClient = new BlobServiceClient(
    BLOB_ADDRESS,
    new DefaultAzureCredential()
);

const containerClient = blobServiceClient.getContainerClient(BLOB_CONTAINER);

router.post('/upload',async(req,res)=>{
  try {
    // AI Generated error check
    const contentLength = parseInt(req.headers['content-length'] ?? '0');
    if (!contentLength) {
    res.status(400).json({ error: 'No file provided' });
    return;
    }
    console.log("Getting headers values");
    const mimeType = req.headers['content-type'];
    const fileName = req.headers['x-file-name'] ?? `upload-${Date.now()}`;

    const blobClient = containerClient.getBlockBlobClient(fileName);
    console.log("streaming to blob");

    // AI generated stream byffer and concurrent connections 
    await blobClient.uploadStream(req, 4 * 1024 * 1024, 4, {
      blobHTTPHeaders: { blobContentType: mimeType }
    });
    console.log("done stream");
    res.json({ fileName: fileName });
    } catch (error) {
    console.error('Upload failed in upload:', error);
    res.status(500).json({ error: 'Upload failed' });
  }
});

router.get('/image/:imgName',async(req,res)=>{
try {

    const blobClient = containerClient.getBlockBlobClient(req.params.imgName) 
    const imgProperties = await blobClient.getProperties();
    const imgDownload = await blobClient.download();
    res.setHeader('Content-Type', imgProperties.contentType || 'image/jpeg');
    imgDownload.readableStreamBody?.pipe(res);
      } catch (error) {
        // AI generated error 
    console.error('Download failed:', error);
    res.status(500).json({ error: 'Image not found' });
  }
});

// Health check for Kubernetes probes
router.get('/health', (req, res) => {
  res.status(200).send('OK');
});


module.exports = router;
