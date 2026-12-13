import time
from fastapi import FastAPI, Query
from fastapi.responses import StreamingResponse

app = FastAPI(title="inference")


@app.get("/generate")
async def generate(prompt: str = Query(...)):
    if not prompt.strip():
        return {"error": {"code": "invalid_request", "message": "prompt is empty"}}

    async def stream():
        for token in ["Привет", ",", " мир", "!"]:
            yield token
            time.sleep(0.05)

    return StreamingResponse(stream(), media_type="text/event-stream")

