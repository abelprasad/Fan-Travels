"""
Small helper that returns a presigned PUT URL if S3 is configured,
or a dummy URL you can still 'pretend-upload' to during UI development.
"""
import os
from app.config import S3_ENDPOINT, S3_BUCKET, S3_ACCESS_KEY, S3_SECRET_KEY

def create_presigned_put(key: str, expires: int = 3600) -> str:
    # If S3 isn't configured, return a stable dummy URL so the frontend can proceed.
    if not (S3_ENDPOINT and S3_BUCKET and S3_ACCESS_KEY and S3_SECRET_KEY):
        return f"https://example.invalid/upload/{key}"
    try:
        import boto3
        s3 = boto3.client(
            "s3",
            endpoint_url=S3_ENDPOINT,
            aws_access_key_id=S3_ACCESS_KEY,
            aws_secret_access_key=S3_SECRET_KEY,
        )
        return s3.generate_presigned_url(
            ClientMethod="put_object",
            Params={"Bucket": S3_BUCKET, "Key": key, "ContentType": "image/jpeg"},
            ExpiresIn=expires,
        )
    except Exception:
        # Fallback in case boto3 or creds fail
        return f"https://example.invalid/upload/{key}"
