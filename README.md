# SkyOrbit Backend

Backend API do **SkyOrbit — Psicologia & Saúde**, separado do frontend.

## Stack

- Laravel 13
- PHP 8.3+
- MySQL/MariaDB
- Eloquent ORM
- Laravel Sanctum
- API REST `/api/v1`
- Upload de foto em `storage/app/public/patients`

Laravel 13 é a versão atual indicada para este projeto; a documentação oficial informa PHP >= 8.3. Sanctum é a opção recomendada pelo Laravel para uma SPA consumindo um backend separado.

## 1. Criar o projeto

Se você estiver começando do zero:

```bash
composer install
copy .env.example .env
php artisan key:generate
```

> Em Linux/macOS use `cp .env.example .env`.

Configure o banco no `.env`:

```env
DB_DATABASE=skyorbit
DB_USERNAME=root
DB_PASSWORD=
```

Crie o banco `skyorbit` no MySQL e rode:

```bash
php artisan install:api
php artisan migrate
php artisan db:seed
php artisan storage:link
php artisan serve
```

`install:api` habilita as rotas API e instala/configura o Sanctum no Laravel 13.

## Login

`POST /api/v1/auth/login`

```json
{
  "email": "demo@skyorbit.local",
  "password": "password"
}
```

Resposta:

```json
{
  "message": "Login realizado com sucesso.",
  "token": "TOKEN...",
  "user": {
    "id": 1,
    "name": "Sávio Gomes",
    "email": "demo@skyorbit.local"
  }
}
```

Nas chamadas protegidas:

```http
Authorization: Bearer TOKEN...
Accept: application/json
```

## Pacientes

### Criar

`POST /api/v1/patients`

```json
{
  "full_name": "Maria da Silva",
  "birth_date": "1995-04-12",
  "cpf": "000.000.000-00",
  "phone": "(81) 99999-9999",
  "email": "maria@email.com",
  "health_plan": "Unimed",
  "continuous_medication": true,
  "has_dependents": false,
  "main_complaint": "Ansiedade e dificuldade para dormir.",
  "relevant_history": "Histórico familiar relevante..."
}
```

### Listar

`GET /api/v1/patients`

### Visualizar

`GET /api/v1/patients/{id}`

### Atualizar

`PUT /api/v1/patients/{id}`

### Excluir

`DELETE /api/v1/patients/{id}`

## Foto

`POST /api/v1/patients/{id}/photo`

Multipart:

```text
photo = arquivo.jpg
```

## Medicações

`GET /api/v1/patients/{patient}/medications`

`POST /api/v1/patients/{patient}/medications`

```json
{
  "name": "Medicamento",
  "dosage": "10 mg",
  "frequency": "1 vez ao dia",
  "notes": "Observações"
}
```

`PUT /api/v1/patients/{patient}/medications/{medication}`

`DELETE /api/v1/patients/{patient}/medications/{medication}`

## Dependentes

`GET /api/v1/patients/{patient}/dependents`

`POST /api/v1/patients/{patient}/dependents`

```json
{
  "name": "João da Silva",
  "relationship": "Filho",
  "birth_date": "2018-06-10",
  "notes": "Acompanhado no mesmo prontuário."
}
```

`PUT /api/v1/patients/{patient}/dependents/{dependent}`

`DELETE /api/v1/patients/{patient}/dependents/{dependent}`

## Estrutura inicial

```text
app/
├── Http/Controllers/Api/
│   ├── AuthController.php
│   ├── PatientController.php
│   ├── PatientMedicationController.php
│   └── PatientDependentController.php
└── Models/
    ├── Patient.php
    ├── PatientMedication.php
    ├── PatientDependent.php
    └── User.php

database/migrations/
├── create_users_table.php
├── create_patients_table.php
├── create_patient_medications_table.php
└── create_patient_dependents_table.php

routes/
└── api.php
```

## Observação importante

Como o SkyOrbit é um microserviço para dados de psicologia e saúde, a próxima camada deve incluir autorização por profissional, auditoria, políticas de acesso, validação de CPF e tratamento cuidadoso de dados pessoais. Não coloque dados sensíveis em logs.

## Próxima expansão planejada

A estrutura está preparada para crescer para:

- Agenda
- Prontuários/sessões
- Evoluções clínicas
- Teleatendimento
- Financeiro
- Relatórios
- Notificações
- Integração Google Calendar/Outlook
