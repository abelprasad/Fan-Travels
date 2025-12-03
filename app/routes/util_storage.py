# app/routes/util_storage.py
"""
Small helper that returns a presigned PUT URL if S3 is configured,
or a dummy URL you can still 'pretend-upload' to during UI development.
"""
from __future__ import annotations

import logging
from app.config import settings


def create_presigned_put(key: str, expires: int = 3600) -> str:
    """
    Generate a presigned PUT URL for uploading an object to S3-compatible storage.

    If S3 is not configured (missing endpoint or keys), returns a dummy URL
    so that frontend upload logic can still proceed in dev mode.
    """
    if not (
        settings.S3_ENDPOINT
        and settings.S3_BUCKET
        and settings.S3_ACCESS_KEY
        and settings.S3_SECRET_KEY
    ):
        return f"https://example.invalid/upload/{key}"

    try:
        import boto3

        s3 = boto3.client(
            "s3",
            endpoint_url=settings.S3_ENDPOINT,
            aws_access_key_id=settings.S3_ACCESS_KEY,
            aws_secret_access_key=settings.S3_SECRET_KEY,
        )
        url = s3.generate_presigned_url(
            ClientMethod="put_object",
            Params={
                "Bucket": settings.S3_BUCKET,
                "Key": key,
                "ContentType": "image/jpeg",
            },
            ExpiresIn=expires,
        )
        return url

    except Exception as e:
        logging.warning(f"Presigned URL generation failed for {key}: {e}")
        # fallback
        return f"https://example.invalid/upload/{key}"
