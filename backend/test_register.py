import requests
import json
import random
import string

def get_random_string(length):
    letters = string.ascii_lowercase
    return ''.join(random.choice(letters) for i in range(length))

email = f"frontend_repro_{get_random_string(5)}@example.com"
print(f"Attempting to register: {email}")

url = "http://localhost:8000/auth/register"
# Mimic Frontend payload exactly
payload = {
    "email": email,
    "password": "password123",
    "full_name": "Frontend User",
    "role": "USER",
    "age": ""  # Frontend sends empty string if not filled, or string if filled
}
headers = {'Content-Type': 'application/json'}

try:
    response = requests.post(url, json=payload, headers=headers)
    print(f"Status Code: {response.status_code}")
    print(f"Response Body: {response.text}")
except Exception as e:
    print(f"Request failed: {e}")
