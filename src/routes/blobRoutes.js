require("dotenv").config();


const { BlobServiceClient } = require("@azure/storage-blob");
const { DefaultAzureCredential } =require ("@azure/identity");
const fs = require("fs");
const express = require('express');
const router = express.Router();

const BLOB_ADDRESS = process.env.BLOB_ADDRESS;
const BLOB_CONTAINER = process.env.BLOB_CONTAINER;

// AI GENERATE Error Check
if (!BLOB_ADDRESS || !BLOB_CONTAINER) {
  throw new Error('Missing required environment variables: BLOB_ADDRESS, BLOB_CONTAINER');
}

const blobServiceClient = new BlobServiceClient(
    BLOB_ADDRESS,
    new DefaultAzureCredential()
);

const containerClient = blobServiceClient.getContainerClient(BLOB_CONTAINER);

router.post('/upload',upload.single('file'),async(req,res)=>{
    const blobName=req.file.filename;
    const blobClient = containerClient.getBlockBlobClient(blobName);

    await blobClient.uploadData(req.file.buffer, {
        blobHTTPHeaders: { blobContentType: req.file.mimetype }
    });
    res.json({ imageUrl: blobClient.url });
});

router.get('/image/:imgName',async(req,res)=>{
    const blobClient = containerClient.getBlockBlobClient(req.params.imgName) 
    const imgProperties = await blobClient.getProperties();
    const imgDownload = await blobClient.download();
    res.setHeader('Content-Type', imgProperties.contentType || 'image/jpeg');
    imgDownload.readableStreamBody?.pipe(res);

});