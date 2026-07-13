import express from "express";
import http from "http";

const app = express();

const server = http.createServer(app);


app.get("/api", (_,res) => {
    return res.status(200).json({status: "ok"})
});

server.listen(3000, () => {
    console.log(`API server is runnnig on port : 3000`)
})