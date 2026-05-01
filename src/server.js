const express = require('express')
const bodyParser = require('body-parser')
const app = express()

app.use(bodyParser.urlencoded({ extended: true }))
app.use(bodyParser.json())

// ==============================
// USUARIOS
// ==============================
const users = [
    { username: "admin", password: "123456" },
    { username: "manuel", password: "password" }
]

// ==============================
// LOGIN PAGE (CON ESTILOS)
// ==============================
app.get('/', (req, res) => {
    res.send(`
    <html>
    <head>
        <title>Pizza Lab</title>
        <style>
            body {
                font-family: Arial;
                background: #1e1e2f;
                color: white;
                display: flex;
                justify-content: center;
                align-items: center;
                height: 100vh;
            }
            .card {
                background: #2c2c3e;
                padding: 30px;
                border-radius: 10px;
                text-align: center;
                width: 300px;
                box-shadow: 0 0 10px rgba(0,0,0,0.5);
            }
            input {
                width: 90%;
                padding: 10px;
                margin: 10px 0;
                border-radius: 5px;
                border: none;
            }
            button {
                padding: 10px 20px;
                background: #ff4757;
                color: white;
                border: none;
                border-radius: 5px;
                cursor: pointer;
            }
            button:hover {
                background: #ff6b81;
            }
        </style>
    </head>
    <body>
        <div class="card">
            <h1>🍕 Pizza Lab</h1>
            <form method="POST" action="/login">
                <input name="username" placeholder="Usuario"/><br/>
                <input name="password" type="password" placeholder="Contraseña"/><br/>
                <button>Ingresar</button>
            </form>
        </div>
    </body>
    </html>
    `)
})

// ==============================
// LOGIN
// ==============================
app.post('/login', (req, res) => {
    const { username, password } = req.body

    const user = users.find(u => u.username == username && u.password == password)

    if (user) {
        global.session = true
        res.redirect('/pizza?user=' + username)
    } else {
        res.send("❌ Invalid credentials")
    }
})

// ==============================
// PIZZA PAGE (CON ESTILO)
// ==============================
app.get('/pizza', (req, res) => {

    if (!global.session) {
        return res.send("❌ Not authenticated")
    }

    const user = req.query.user

    res.send(`
    <html>
    <head>
        <style>
            body {
                font-family: Arial;
                background: #121212;
                color: white;
                text-align: center;
            }
            .container {
                margin-top: 50px;
            }
            .pizza {
                background: #1e1e2f;
                margin: 15px auto;
                padding: 20px;
                width: 300px;
                border-radius: 10px;
                box-shadow: 0 0 10px rgba(0,0,0,0.5);
            }
            button {
                padding: 10px;
                background: #ff4757;
                color: white;
                border: none;
                border-radius: 5px;
                cursor: pointer;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>Bienvenido ${user} 🍕</h1>

            <div class="pizza">
                <h3>Margarita</h3>
                <p>$10</p>
            </div>

            <div class="pizza">
                <h3>Pepperoni</h3>
                <p>$12</p>
            </div>

            <div class="pizza">
                <h3>Hawaiana</h3>
                <p>$11</p>
            </div>

            <form method="GET" action="/order">
                <input name="pizza" placeholder="¿Qué pizza quieres?" />
                <br><br>
                <button>Ordenar</button>
            </form>
        </div>
    </body>
    </html>
    `)
})

// ==============================
// ORDEN
// ==============================
app.get('/order', (req, res) => {
    const pizza = req.query.pizza

    res.send(`
        <h1>🧾 Pedido confirmado</h1>
        <p>Has pedido: ${pizza}</p>
    `)
})

// ==============================
app.listen(3000, () => {
    console.log("Running on http://localhost:3000")
})