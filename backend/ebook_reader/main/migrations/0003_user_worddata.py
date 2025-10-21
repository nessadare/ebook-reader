# Generated manually: add UserWordData model and optional user FK on WordData
from django.db import migrations, models
import django.db.models.deletion


def create_userworddata(apps, schema_editor):
    # No data migration needed
    pass


class Migration(migrations.Migration):

    dependencies = [
        ('main', '0002_book_created_at_book_is_default_book_updated_at'),
    ]

    operations = [
        migrations.AddField(
            model_name='worddata',
            name='user',
            field=models.ForeignKey(
                blank=True, null=True, on_delete=django.db.models.deletion.CASCADE, related_name='worddata', to='main.user'),
        ),
        migrations.CreateModel(
            name='UserWordData',
            fields=[
                ('id', models.BigAutoField(auto_created=True,
                 primary_key=True, serialize=False, verbose_name='ID')),
                ('word', models.CharField(max_length=100)),
                ('click_count', models.PositiveIntegerField(default=0)),
                ('translation', models.CharField(
                    blank=True, max_length=255, null=True)),
                ('page', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE,
                 related_name='user_words', to='main.page')),
                ('user', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE,
                 related_name='user_worddata', to='main.user')),
            ],
            options={
                'unique_together': {('user', 'page', 'word')},
            },
        ),
    ]
