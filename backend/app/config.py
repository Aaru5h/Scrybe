import os

from dotenv import load_dotenv

load_dotenv()

TAVILY_API_KEY = os.getenv("TAVILY_API_KEY", "")
LLM_API_KEY = os.getenv("LLM_API_KEY", "")
LLM_BASE_URL = os.getenv("LLM_BASE_URL", "https://api.groq.com/openai/v1")
LLM_MODEL = os.getenv("LLM_MODEL", "llama-3.3-70b-versatile")

MAX_CHARS_PER_SOURCE = int(os.getenv("MAX_CHARS_PER_SOURCE", "6000"))
MAX_SOURCES = int(os.getenv("MAX_SOURCES", "5"))
