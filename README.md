# Assignment 1 — Server-Side Programming Fundamentals with Node.js (Books API)

## Student Information
- **Full Name:** Sarbasov Ayan
- **Group:** SE2538
- **Student ID (last digit):** 250451 (`1`)
- **Variant:** 1 — Books (`/api/books`)

## Project Description
A REST-style JSON API built with **pure Node.js** using only built-in modules (`http`, `fs/promises`, `path`, `crypto`, `URL`) without Express or any other framework. Data is persisted asynchronously in `data/books.json`.

## Prerequisites
- Node.js LTS v22 or newer
- npm

## Installation and Running

```bash
npm install
npm start
npm run dev
```
The server listens on process.env.PORT or port 3000 by default (http://localhost:3000).API EndpointsMethodPathDescriptioncurl ExampleGET/API infocurl -i http://localhost:3000/GET/api/booksList all books (optional ?author=<value> filter)curl -i "http://localhost:3000/api/books?author=Martin%20Fowler"GET/api/books/:idGet one book by IDcurl -i http://localhost:3000/api/books/11111111-1111-4111-8111-111111111101POST/api/booksCreate a new bookcurl -i -X POST http://localhost:3000/api/books -H "Content-Type: application/json" -d "{\"title\":\"Go in Action\",\"author\":\"William Kennedy\",\"year\":2016,\"isRead\":false}"PUT/api/books/:idReplace an existing bookcurl -i -X PUT http://localhost:3000/api/books/11111111-1111-4111-8111-111111111101 -H "Content-Type: application/json" -d "{\"title\":\"Clean Code\",\"author\":\"Robert C. Martin\",\"year\":2008,\"isRead\":true}"PATCH/api/books/:idPartially update a bookcurl -i -X PATCH http://localhost:3000/api/books/11111111-1111-4111-8111-111111111102 -H "Content-Type: application/json" -d "{\"isRead\":true}"DELETE/api/books/:idDelete a book by IDcurl -i -X DELETE http://localhost:3000/api/books/11111111-1111-4111-8111-111111111105Validation Rules (Books)title: required non-empty stringauthor: required non-empty stringyear: required integer between 1450 and the current yearisRead: required booleanServer-managed fields (id, createdAt, updatedAt) and unknown fields sent by the client are ignored.
