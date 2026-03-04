from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

passwords = {
    "admin123": None,
    "user123": None
}

for password in passwords.keys():
    hash_value = pwd_context.hash(password)
    passwords[password] = hash_value
    print(f"{password}: {hash_value}")

print("\n=== Neo4j Cypher Queries ===\n")

print("-- Admin User --")
print(f"MERGE (u:User {{user_id: 'admin'}})")
print(f"SET u.password = '{passwords['admin123']}',")
print(f"    u.name = 'Admin',")
print(f"    u.role = 'ADMIN',")
print(f"    u.created_at = datetime()")
print(f"RETURN u")

print("\n-- Regular User --")
print(f"MERGE (u:User {{user_id: 'user'}})")
print(f"SET u.password = '{passwords['user123']}',")
print(f"    u.name = 'User',")
print(f"    u.role = 'USER',")
print(f"    u.created_at = datetime()")
print(f"RETURN u")
