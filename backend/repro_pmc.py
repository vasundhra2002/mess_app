import asyncio
import httpx

# Configuration
BASE_URL = "http://localhost:8000"
PMC_EMAIL = "adi@gmail.com"
PMC_PASSWORD = "password123" # Assuming default or I'll try to register if fails, but usually dev passwords are simple. 
# Wait, I don't know the password. I should check if I can reset it or if I can use the 'test_register.py' approach to create a NEW PMC if needed. 
# Or better, I can inspect the DB or just assuming "password" or "123456" or "secret".
# Let's try to login. If it fails, I'll print that.

async def reproduce():
    async with httpx.AsyncClient(base_url=BASE_URL) as client:
        # 1. Register new PMC
        print("Registering new PMC...")
        reg_data = {
            "email": "debug_pmc_v2@gmail.com",
            "password": "password123",
            "full_name": "Debug PMC",
            "role": "PMC",
            "age": "30"
        }
        # Ignore registration error (might already exist)
        await client.post("/auth/register", json=reg_data)

        # 2. Login
        print(f"Logging in...")
        login_res = await client.post("/auth/login", data={"username": reg_data["email"], "password": reg_data["password"]})
        
        if login_res.status_code != 200:
            print(f"Login failed: {login_res.status_code} {login_res.text}")
            return

        token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        print("Login successful.")

        # 3. Approve Booking 14 (known PENDING_PMC)
        booking_id = 14
        print(f"Attempting to APPROVE booking {booking_id}...")
        update_res = await client.put(
            f"/bookings/{booking_id}",
            json={"status": "APPROVED"},
            headers=headers
        )
        
        print(f"Update Result Status: {update_res.status_code}")
        print(f"Update Result Body: {update_res.text}")

if __name__ == "__main__":
    asyncio.run(reproduce())
