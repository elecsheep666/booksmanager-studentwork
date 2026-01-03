class APIError(Exception):
    def __init__(self, message, status_code=400, payload=None):
        super().__init__()
        self.message = message
        self.status_code = status_code
        self.payload = payload

    def to_dict(self):
        rv = dict(self.payload or ())
        rv['error'] = self.message
        return rv


class ValidationError(APIError):
    def __init__(self, message, payload=None):
        super().__init__(message, 400, payload)


class NotFoundError(APIError):
    def __init__(self, message, payload=None):
        super().__init__(message, 404, payload)


class ConflictError(APIError):
    def __init__(self, message, payload=None):
        super().__init__(message, 409, payload)


class BusinessError(APIError):
    def __init__(self, message, payload=None):
        super().__init__(message, 422, payload)
