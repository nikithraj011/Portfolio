"""Small in-memory limiter (per process). Use Redis or a reverse proxy limiter for multi-worker deployments."""
import time
from collections import defaultdict, deque

_hits = defaultdict(deque)


def blocked(key, limit, window):
    now = time.time()
    q = _hits[key]
    while q and now - q[0] > window:
        q.popleft()
    return len(q) >= limit


def record(key):
    _hits[key].append(time.time())
