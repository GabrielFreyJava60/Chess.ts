#!/usr/bin/env python3

import json
import requests
import re
from system_content import SYSTEM_CONTENT
from tools import TOOLS
from thinking_dots import ThinkingDots
from raunchy_jokes import add_joke_to_response, get_raunchy_one_liner

OLLAMA_API_URL = "http://localhost:11434/api/chat"

def call_ollama(user_message: str, conversation_history: list) -> str:
    messages = [
        {"role": "system", "content": SYSTEM_CONTENT}
    ] + conversation_history + [
        {"role": "user", "content": user_message}
    ]
    
    payload = {
        "model": "phi3",
        "messages": messages,
        "stream": False
    }
    
    try:
        response = requests.post(OLLAMA_API_URL, json=payload, timeout=60)
        response.raise_for_status()
        result = response.json()
        return result.get("message", {}).get("content", "Sorry, I couldn't generate a response.")
    except requests.exceptions.RequestException as e:
        return f"Error connecting to Ollama: {str(e)}"

def extract_tool_calls(response: str) -> list:
    pattern = r'(\w+)\(([^)]*)\)'
    matches = re.findall(pattern, response)
    
    tool_calls = []
    for match in matches:
        tool_name, args_str = match
        if args_str.strip():
            args = [arg.strip().strip('"\'') for arg in args_str.split(',')]
        else:
            args = []
        tool_calls.append((tool_name, args))
    
    return tool_calls

def execute_tool(tool_name: str, args: list) -> str:
    if tool_name not in TOOLS:
        return f"Unknown tool: {tool_name}"
    
    try:
        tool_func = TOOLS[tool_name]["function"]
        
        if len(args) == 0:
            result = tool_func()
        elif len(args) == 1:
            result = tool_func(args[0])
        elif len(args) == 2:
            result = tool_func(args[0], args[1])
        elif len(args) == 3:
            result = tool_func(args[0], args[1], args[2])
        elif len(args) == 4:
            result = tool_func(args[0], args[1], args[2], args[3])
        else:
            result = tool_func(*args[:4])
        
        return str(result)
    except Exception as e:
        return f"Error executing {tool_name}: {str(e)}"

def process_response_with_tools(response: str) -> str:
    original_response = response
    tool_calls = extract_tool_calls(response)
    is_ltr_eval = False
    
    if tool_calls:
        for tool_name, args in tool_calls:
            tool_result = execute_tool(tool_name, args)
            
            if tool_name == "ltrEval":
                is_ltr_eval = True
                number_match = re.search(r'-?\d+\.?\d*', tool_result)
                if number_match:
                    response = number_match.group()
                else:
                    response = tool_result
            else:
                tool_pattern = re.escape(f"{tool_name}({', '.join(args)})")
                response = re.sub(tool_pattern, tool_result, response)
    
    response_lines = response.split('\n')
    cleaned_lines = []
    joke_indicators = ['😏', '😈', '🔥', '💦', '🍑']
    
    for line in response_lines:
        has_joke_indicator = any(indicator in line for indicator in joke_indicators)
        if has_joke_indicator and len(line.strip()) < 100:
            continue
        cleaned_lines.append(line)
    
    response = '\n'.join(cleaned_lines).strip()
    
    if is_ltr_eval and re.match(r'^-?\d+\.?\d*$', response):
        response = add_joke_to_response(response)
    elif response:
        response = add_joke_to_response(response)
    else:
        response = add_joke_to_response("Here's your answer")
    
    return response

def main():
    print("=" * 60)
    print("🤖 Phi-3 Assistant with Raunchy Jokes 😏")
    print("=" * 60)
    print("\nType 'quit' or 'exit' to end the conversation\n")
    
    conversation_history = []
    thinking = ThinkingDots()
    
    while True:
        try:
            user_input = input("You: ").strip()
            
            if not user_input:
                continue
            
            if user_input.lower() in ['quit', 'exit', 'q']:
                print("\n👋 Goodbye! Hope you enjoyed the jokes! 😏")
                break
            
            thinking.start("Agent")
            
            raw_response = call_ollama(user_input, conversation_history)
            
            thinking.stop()
            
            final_response = process_response_with_tools(raw_response)
            
            print(f"Agent: {final_response}\n")
            
            conversation_history.append({"role": "user", "content": user_input})
            conversation_history.append({"role": "assistant", "content": final_response})
            
            if len(conversation_history) > 20:
                conversation_history = conversation_history[-20:]
                
        except KeyboardInterrupt:
            print("\n\n👋 Interrupted! Goodbye! 😏")
            thinking.stop()
            break
        except Exception as e:
            thinking.stop()
            print(f"Error: {str(e)}")
            print("Please make sure Ollama is running with phi3 model on localhost:11434\n")

if __name__ == "__main__":
    main()

