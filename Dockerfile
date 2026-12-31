FROM python:3.13-alpine
WORKDIR /app
COPY index.html server.py ./
COPY css ./css
COPY js ./js
USER nobody
ENV PORT=8080
EXPOSE 8080
CMD ["python3", "server.py"]
