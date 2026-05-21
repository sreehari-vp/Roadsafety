import os
import openai
from typing import List, Dict, Any


def get_openai_client():
    """Initialize OpenAI client using API key from environment."""
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise RuntimeError("OPENAI_API_KEY not set in environment")
    openai.api_key = api_key
    return openai


def get_chat_completion(messages: List[Dict[str, str]]) -> str:
    """Send a list of messages to OpenAI chat completion and return the assistant response.

    Args:
        messages: List of dicts with ``role`` ("system", "user", "assistant") and ``content``.

    Returns:
        The text response from the assistant.
    """
    client = get_openai_client()
    response = client.ChatCompletion.create(
        model="gpt-4o-mini",
        messages=messages,
        temperature=0.7,
    )
    return response.choices[0].message.content.strip()
