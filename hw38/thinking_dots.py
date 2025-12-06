import sys
import time
import threading

class ThinkingDots:
    def __init__(self):
        self.running = False
        self.thread = None
    
    def start(self, message="Thinking"):
        self.running = True
        self.thread = threading.Thread(target=self._animate, args=(message,))
        self.thread.daemon = True
        self.thread.start()
    
    def stop(self):
        self.running = False
        if self.thread:
            self.thread.join(timeout=0.5)
        sys.stdout.write('\r' + ' ' * 50 + '\r')
        sys.stdout.flush()
    
    def _animate(self, message):
        dots = 0
        while self.running:
            sys.stdout.write(f'\r{message}{"." * (dots % 4)}   ')
            sys.stdout.flush()
            dots += 1
            time.sleep(0.3)


