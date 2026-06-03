from fastapi import FastAPI, Form, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from openai import OpenAI
import pdfplumber
from dotenv import load_dotenv
from openai import OpenAI
import os

load_dotenv()

client = OpenAI(
    api_key=os.getenv("OPENAI_API_KEY")
)
app = FastAPI()


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

#  Home route
@app.get("/")
def home():
    return {"message": "Backend is running "}



def chunk_text(text, max_chars=3000):
    return [text[i:i + max_chars] for i in range(0, len(text), max_chars)]



def generate_summary(text):
    chunks = chunk_text(text)
    summaries = []

    
    for chunk in chunks:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "Summarize the text in clear bullet points."},
                {"role": "user", "content": chunk}
            ],
            max_tokens=150
        )
        summaries.append(response.choices[0].message.content)

   
    combined_text = " ".join(summaries)

    
    final_response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {"role": "system", "content": "Create a final concise summary."},
            {"role": "user", "content": combined_text}
        ],
        max_tokens=200
    )

    return final_response.choices[0].message.content



@app.post("/summarize/")
def summarize(text: str = Form(...)):
    try:
        summary = generate_summary(text)
        return {"summary": summary}
    except Exception as e:
        return {"summary": f"Error: {str(e)}"}



@app.post("/summarize-pdf/")
async def summarize_pdf(file: UploadFile = File(...)):
    try:
        text = ""

        with pdfplumber.open(file.file) as pdf:
            for page in pdf.pages:
                text += page.extract_text() or ""

        summary = generate_summary(text)
        return {"summary": summary}

    except Exception as e:
        return {"summary": f"Error: {str(e)}"}