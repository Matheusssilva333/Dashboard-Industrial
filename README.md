# Dashboard de métricas de manutenção automotiva 
 O objetivo do projeto é unir a engenharia de processos à **Inteligência Artificial Avançada** e práticas rigorosas de **Segurança da Informação (DevSecOps)** para prever falhas mecânicas, automatizar ordens de serviço e blindar os dados da operação contra ataques.

---

## 🏗️ 1. Engenharia de Processos & Infraestrutura de Dados

O backend do sistema foi projetado para simular o fluxo real de telemetria de uma frota de veículos comerciais (pressão do óleo, temperatura do motor, vibração do chassi, rotação e desgaste de freios).

*   **Simulador de Telemetria IoT (Python):** Script assíncrono que gera dados flutuantes fictícios de sensores automotivos e os injeta via API a cada 5 segundos.
*   **Orquestração de Dados (Java & API):** Microsserviço em Java responsável pelo tratamento de regras de negócio pesadas e roteamento das métricas.
*   **Camada de Persistência (SQL & Supabase):** Banco de dados relacional modelado via **DBeaver** e hospedado no **Supabase**, utilizando queries otimizadas e triggers para cálculo de KPIs como *MTBF* (Tempo Médio Entre Falhas) e *MTTR* (Tempo Médio para Reparo).

---

## 🤖 2. Sistemas Autônomos & Camada de IA (O Cérebro)

A plataforma não é apenas analítica; ela é **tomadora de decisão**. Foram integrados agentes inteligentes autônomos utilizando APIs de LLMs de última geração, validados localmente via **Claude Code** e **Gemini CLI**.

*   **Agente de Triagem Preditiva:** Monitora o banco SQL em tempo real. Ao detectar anomalias combinadas (ex: alta temperatura + queda de pressão do óleo), o agente aciona uma LLM que redige autonomamente um relatório técnico detalhado da provável causa da falha.
*   **Agente de Automação de Ordens de Serviço (OS):** Sem intervenção humana, o sistema gera uma OS no banco de dados, define a prioridade (Crítica/Alta/Baixa) e dispara uma notificação formatada para a equipe de mecânicos.
*   **Assistente RAG Corporativo:** Chatbot integrado ao dashboard onde gestores de frota podem interagir em linguagem natural com os manuais técnicos de manutenção dos veículos armazenados de forma vetorizada.
    *   *Exemplo de Query:* "Qual o torque de aperto do cabeçote do modelo X e qual a última vez que o veículo 42 apresentou superaquecimento?"

---

## 🔒 3. Auditoria de Segurança & Blindagem (DevSecOps)

Para garantir que um sistema autônomo industrial seja viável em produção, a aplicação foi submetida a uma esteira rigorosa de testes de intrusão e contramedidas de segurança.

*   **Testes de Invasão em APIs (Burp Suite & SQLmap):** 
    *   Utilização do **SQLmap** para validar que todos os endpoints e inputs do dashboard estão 100% protegidos contra *SQL Injection*.
    *   Utilização do **Burp Suite** para interceptar requisições HTTP, auditando a robustez dos tokens de autenticação (JWT) e evitando falhas de IDOR (Broken Object Level Authorization).
*   **Análise de Tráfego de Rede (Wireshark & Nmap):**
    *   Mapeamento de portas e serviços locais com **Nmap** para garantir o fechamento de vetores de ataque desnecessários.
    *   Inspeção de pacotes via **Wireshark** para certificar que os dados simulados de telemetria IoT trafegam de forma estritamente criptografada via HTTPS/TLS, impedindo ataques de *Man-in-the-Middle*.
*   **Segurança de IA (Prompt Injection Defense):**
    *   Implementação de camadas de sanitização (*guardrails*) nos inputs do assistente RAG, impedindo que usuários mal-intencionados injetem comandos maliciosos para extrair dados confidenciais da frota ou burlar as regras de escopo da IA.

---

## 🛠️ Stack Tecnológica Utilizada

*   **Backend & Automação:** Python 3.11, Java 17, Postman (Validação de Endpoints), Windows PowerShell (Scripts de automação local).
*   **Banco de Dados & Cloud:** SQL, Supabase (PostgreSQL), Firebase, DBeaver.
*   **Ecosystem de IA:** Engenharia de Prompt Avançada, Frameworks RAG, Claude Code, Gemini CLI.
*   **Security Suite:** Kali Linux (Ambiente de testes), Ubuntu Server (Hospedagem simulada), Burp Suite, SQLmap, Nmap, Wireshark.
