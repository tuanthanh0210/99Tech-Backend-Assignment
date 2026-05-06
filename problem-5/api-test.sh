#!/bin/bash

BASE_URL="http://localhost:3000/api/v1"

echo "🚀 Testing CRUD API Endpoints"
echo "================================"

# Health check
echo "1. Health Check"
curl -X GET "$BASE_URL/health" | jq
echo -e "\n"

# Create a user
echo "2. Create User"
USER_RESPONSE=$(curl -s -X POST "$BASE_URL/users" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "phone": "1234567890",
    "address": "123 Main Street, City, State"
  }')
echo $USER_RESPONSE | jq
USER_ID=$(echo $USER_RESPONSE | jq -r '.data.id')
echo -e "\n"

# Get all users
echo "3. Get All Users"
curl -s -X GET "$BASE_URL/users?page=1&limit=5" | jq
echo -e "\n"

# Get user by ID
echo "4. Get User by ID: $USER_ID"
curl -s -X GET "$BASE_URL/users/$USER_ID" | jq
echo -e "\n"

# Update user
echo "5. Update User"
curl -s -X PUT "$BASE_URL/users/$USER_ID" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Jane",
    "lastName": "Smith",
    "phone": "9876543210"
  }' | jq
echo -e "\n"

# Get updated user
echo "6. Get Updated User"
curl -s -X GET "$BASE_URL/users/$USER_ID" | jq
echo -e "\n"

# Search users
echo "7. Search Users"
curl -s -X GET "$BASE_URL/users?search=Jane" | jq
echo -e "\n"

# Delete user
echo "8. Delete User"
curl -s -X DELETE "$BASE_URL/users/$USER_ID" | jq
echo -e "\n"

# Try to get deleted user (should return 404)
echo "9. Try to Get Deleted User (should return 404)"
curl -s -X GET "$BASE_URL/users/$USER_ID" | jq

echo -e "\n✅ API Testing Complete!"
