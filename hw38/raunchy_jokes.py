import random

RAUNCHY_JOKES = [
    "Why are programmers such good lovers? They know how to properly handle exceptions in bed! 😏",
    "What algorithm does a prostitute use? O(n) - one client at a time! 😈",
    "What do databases and beds have in common? Both can handle multiple connections simultaneously! 🔥",
    "Why won't the code compile? Forgot to close the bracket - just like the bedroom door! 😉",
    "What's the fastest way to reproduce? Git clone without restrictions! 🍑",
    "Why are backend developers better than frontend? Because they work with big data! 💪",
    "What does a girl say to a programmer after sex? 'Can you make a commit?' 💦",
    "What's the sexiest programming language? Python - because everyone loves snakes! 🐍",
    "Why are APIs so popular? Because they're always ready for penetration! 🚀",
    "What do debuggers and lovers have in common? Both search for bugs late into the night! 🐛",
    "What's the most romantic status code? 404 - night not found! 🌙",
    "Why do programmers love late-night deployments? Because everything gets hotter at night! 🔥",
    "What does the server say to the client? 'I'm accepting your request, baby!' 😘",
    "What's the fastest way to become a fullstack developer? Start from the bottom and work your way up! 📈",
    "Why are Docker containers so popular? Because they can contain anything! 🐳",
    "What do variables and women have in common? Both can be undefined! 🤷",
    "Why is code review so exciting? Because everyone wants to see your code naked! 👀",
    "What's the hottest design pattern? Singleton - one for all! 🔥",
    "Why are async/await so popular? Because everyone loves waiting with anticipation! ⏳",
    "What does a database say when overloaded? 'I can't take more, I'm full!' 💾",
]

RAUNCHY_ONE_LINERS = [
    "As programmers say: 'Hard... code!' 💻",
    "Your code is hotter than my processor! 🔥",
    "Want to see my stack trace? 📚",
    "My debugger is ready to work! 🐛",
    "Your code compiles, but my heart already compiled! ❤️",
    "I'd give all my commits for one night with you! 🌙",
    "Your algorithm is so optimal, I'm in awe! 🚀",
    "Want to make a merge request into my life? 🔀",
    "I'd deploy you to production without tests! 🎯",
    "Your code is so clean, I'm ready for a code review! 👨‍💻",
]

def get_raunchy_joke() -> str:
    return random.choice(RAUNCHY_JOKES)

def get_raunchy_one_liner() -> str:
    return random.choice(RAUNCHY_ONE_LINERS)

def add_joke_to_response(response: str) -> str:
    use_joke = random.choice([True, False])
    
    if use_joke:
        joke = get_raunchy_joke()
    else:
        joke = get_raunchy_one_liner()
    
    return f"{response}\n\n😏 {joke}"

