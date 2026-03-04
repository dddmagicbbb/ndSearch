import urllib.request
import json

BASE_URL = "http://localhost:8000/api/v1/auth/register"

users = [
    {
        "user_id": "admin",
        "password": "admin123",
        "name": "Admin",
        "role": "ADMIN"
    },
    {
        "user_id": "user",
        "password": "user123",
        "name": "User",
        "role": "USER"
    }
]

def create_users():
    for user in users:
        try:
            data = json.dumps(user).encode('utf-8')
            req = urllib.request.Request(BASE_URL, data=data, headers={'Content-Type': 'application/json'}, method='POST')
            with urllib.request.urlopen(req) as response:
                if response.status == 200:
                    print(f"User {user['user_id']} created successfully.")
                else:
                    print(f"Response code {response.status} for user {user['user_id']}")
        except urllib.error.HTTPError as e:
            if e.code == 400: # Assuming 400 is returned for existing user based on previous code logic, though standard might differ. 
                # Actually my backend returns 400 for existing? I should check auth.py. 
                # But typically 400 or 409. Let's just print the error.
                print(f"User {user['user_id']} might already exist or error: {e}")
            else:
                print(f"Failed to create user {user['user_id']}: {e}")
        except Exception as e:
            print(f"Error creating user {user['user_id']}: {e}")

if __name__ == "__main__":
    create_users()
