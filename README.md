# Vulnerable Lab SonarQube

Aplicación Node.js creada solo para práctica en entorno controlado. Contiene malas prácticas intencionales para que SonarQube/SonarCloud marque bugs, vulnerabilidades, security hotspots y code smells.

## Ejecutar local

```bash
npm install
npm start
```

La app queda en:

```text
http://localhost:3000
```

## Analizar con SonarQube

```bash
sonar-scanner
```

## Vulnerabilidades intencionales

- Credenciales hardcodeadas.
- Secreto JWT hardcodeado.
- SQL construido por concatenación.
- Hash MD5 inseguro.
- Uso de Math.random para token.
- CORS abierto.
- Error con stack trace expuesto.
- Lectura de archivo usando entrada del usuario sin normalizar.
- HTML generado con datos del usuario sin escape.
- Lógica de autenticación débil.
