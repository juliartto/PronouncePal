from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # Origens liberadas no CORS, separadas por vírgula
    cors_origins: str = "http://localhost:3000"

    # Sem DATABASE_URL, usa um arquivo SQLite local
    database_url: str = "sqlite:///pronouncepal.db"

    azure_speech_key: str = ""
    azure_speech_region: str = "eastus"

    # Sem valor padrão: a API não sobe sem a chave que assina os tokens
    jwt_secret: str
    jwt_horas: int = 8

    @property
    def cors_origins_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


settings = Settings()
