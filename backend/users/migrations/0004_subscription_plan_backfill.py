from decimal import Decimal

from django.db import migrations, models
import django.db.models.deletion


def create_plans_and_backfill(apps, schema_editor):
    SubscriptionPlan = apps.get_model('users', 'SubscriptionPlan')
    Subscription = apps.get_model('users', 'Subscription')

    plan_defs = {
        'free': {
            'name': 'Free',
            'tagline': 'Starter plan',
            'monthly_price': Decimal('0.00'),
            'yearly_price': Decimal('0.00'),
            'max_salons': 1,
            'is_active': True,
            'display_order': 0,
        },
        'basic': {
            'name': 'Basic',
            'tagline': 'Single location',
            'monthly_price': Decimal('100.00'),
            'yearly_price': Decimal('1200.00'),
            'max_salons': 1,
            'is_active': True,
            'display_order': 1,
        },
        'pro': {
            'name': 'Pro',
            'tagline': 'Multi-location',
            'monthly_price': Decimal('200.00'),
            'yearly_price': Decimal('2400.00'),
            'max_salons': 3,
            'is_active': True,
            'display_order': 2,
        },
    }

    plan_map = {}
    for code, data in plan_defs.items():
        plan, _ = SubscriptionPlan.objects.get_or_create(code=code, defaults=data)
        plan_map[code] = plan

    for subscription in Subscription.objects.all():
        code = getattr(subscription, 'plan_type', None) or 'free'
        plan = plan_map.get(code, plan_map['free'])
        subscription.plan_id = plan.id
        subscription.max_salons = plan.max_salons
        if subscription.billing_cycle == 'yearly':
            subscription.amount = plan.yearly_price
        else:
            subscription.amount = plan.monthly_price
        subscription.save(update_fields=['plan', 'max_salons', 'amount'])


class Migration(migrations.Migration):

    dependencies = [
        ('users', '0003_userprofile_timezone'),
    ]

    operations = [
        migrations.CreateModel(
            name='SubscriptionPlan',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('code', models.SlugField(max_length=40, unique=True)),
                ('name', models.CharField(max_length=120)),
                ('tagline', models.CharField(blank=True, max_length=160)),
                ('description', models.TextField(blank=True)),
                ('features', models.TextField(blank=True, help_text='One feature per line.')),
                ('monthly_price', models.DecimalField(decimal_places=2, default=0, max_digits=10)),
                ('yearly_price', models.DecimalField(decimal_places=2, default=0, max_digits=10)),
                ('max_salons', models.IntegerField(default=1)),
                ('is_active', models.BooleanField(default=True)),
                ('display_order', models.PositiveIntegerField(default=0)),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('updated_at', models.DateTimeField(auto_now=True)),
            ],
            options={
                'verbose_name': 'Subscription Plan',
                'verbose_name_plural': 'Subscription Plans',
                'ordering': ['display_order', 'name'],
            },
        ),
        migrations.AddField(
            model_name='subscription',
            name='plan',
            field=models.ForeignKey(
                blank=True,
                null=True,
                on_delete=django.db.models.deletion.PROTECT,
                related_name='subscriptions',
                to='users.subscriptionplan',
            ),
        ),
        migrations.RunPython(create_plans_and_backfill, migrations.RunPython.noop),
        migrations.RemoveField(
            model_name='subscription',
            name='plan_type',
        ),
        migrations.AlterField(
            model_name='subscription',
            name='plan',
            field=models.ForeignKey(
                on_delete=django.db.models.deletion.PROTECT,
                related_name='subscriptions',
                to='users.subscriptionplan',
            ),
        ),
    ]
