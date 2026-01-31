from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from django.conf import settings
from django.utils import timezone


class ActivateUserTimezoneMiddleware:
    """Activate per-user timezone for each request."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        tzname = None
        user = getattr(request, "user", None)
        if user is not None and user.is_authenticated:
            try:
                tzname = user.profile.timezone
            except Exception:
                tzname = None

        if not tzname:
            tzname = settings.TIME_ZONE

        try:
            timezone.activate(ZoneInfo(tzname))
        except ZoneInfoNotFoundError:
            timezone.activate(ZoneInfo(settings.TIME_ZONE))

        response = self.get_response(request)
        timezone.deactivate()
        return response
