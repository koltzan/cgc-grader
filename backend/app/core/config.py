from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

_MODELS_DIR = Path(__file__).parent.parent.parent / "models"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env")

    cors_origins: str = "http://localhost:5173"
    max_upload_bytes: int = 10 * 1024 * 1024  # 10MB
    model_path: Path = _MODELS_DIR / "efficientnet_b0_v1.pt"

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


settings = Settings()
