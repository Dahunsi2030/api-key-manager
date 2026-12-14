import express from "express";

const app = express();
const port = 3000;

app.use(express.json());

app.get("/", (req, res) => {
    res.status(200).json({
        message: "API Key Manager is running"
    });
});


/* Add a health check endpoint to monitor the status of the application */
app.get("/health", (req, res) => {
    res.status(200).json({ 
        status: "OK",
        uptime: process.uptime(),
        timestamp: new Date().toISOString() 
    });
});

app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});