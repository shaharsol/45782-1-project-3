#!/bin/bash

echo "🚀 Initializing LocalStack S3..."

# Create the vacation-images bucket
awslocal s3 mb s3://vacation-images

echo "✅ Bucket 'vacation-images' created successfully!"

# Set bucket to public read
awslocal s3api put-bucket-acl --bucket vacation-images --acl public-read

echo "✅ Bucket set to public read"

echo "🎉 LocalStack S3 initialization complete!"

