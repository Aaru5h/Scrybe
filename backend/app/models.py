from typing import Literal

from pydantic import BaseModel, Field

LengthPreset = Literal["quick", "standard", "full"]

# Approximate word targets for each preset
PRESET_WORDS = {"quick": 100, "standard": 500, "full": 2000}


class ResearchRequest(BaseModel):
    query: str = Field(min_length=1)
    length: LengthPreset | None = "standard"
    custom_words: int | None = Field(default=None, ge=25, le=10000)

    def target_words(self) -> int:
        if self.custom_words:
            return self.custom_words
        return PRESET_WORDS[self.length or "standard"]


class Source(BaseModel):
    title: str
    url: str


class ResearchResponse(BaseModel):
    session_id: str
    summary: str
    sources: list[Source]
    warnings: list[str] = []


class AskRequest(BaseModel):
    session_id: str
    question: str = Field(min_length=1)


class AskResponse(BaseModel):
    answer: str
    cited_sources: list[Source]
