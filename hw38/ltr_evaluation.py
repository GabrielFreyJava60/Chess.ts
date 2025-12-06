def ltrEval(expr: str) -> float:
    if not expr or not expr.strip():
        raise ValueError("Empty expression")
    
    expr = expr.replace(" ", "")
    
    import re
    tokens = re.findall(r'(\d+\.?\d*|[+\-*/()]|\*\*)', expr)
    
    if not tokens:
        raise ValueError("Invalid expression")
    
    def evaluate_tokens(tokens):
        result = None
        operator = None
        i = 0
        
        while i < len(tokens):
            token = tokens[i]
            
            if token == '(':
                paren_count = 1
                j = i + 1
                while j < len(tokens) and paren_count > 0:
                    if tokens[j] == '(':
                        paren_count += 1
                    elif tokens[j] == ')':
                        paren_count -= 1
                    j += 1
                
                inner_tokens = tokens[i+1:j-1]
                value = evaluate_tokens(inner_tokens)
                i = j
            elif token in ['+', '-', '*', '/', '**']:
                operator = token
                i += 1
                continue
            else:
                try:
                    value = float(token)
                except ValueError:
                    raise ValueError(f"Invalid token: {token}")
                i += 1
            
            if result is None:
                result = value
            elif operator == '+':
                result += value
            elif operator == '-':
                result -= value
            elif operator == '*':
                result *= value
            elif operator == '/':
                if value == 0:
                    raise ValueError("Division by zero")
                result /= value
            elif operator == '**':
                result **= value
            
            operator = None
        
        return result
    
    return evaluate_tokens(tokens)


