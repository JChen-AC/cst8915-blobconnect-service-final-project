const express = require('express');
const app     = express();

// Serve static files from a current directory 
app.use(express.static(__dirname));

// add routes 
const blobRoutes = require('./routes/blobRoutes');
app.use('/', blobRoutes); 

// run the app
app.listen(3005, () => {
  console.log('Server running at http://localhost:3005');
});