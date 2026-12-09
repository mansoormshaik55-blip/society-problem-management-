from datetime import datetime, timedelta, timezone
from flask_login import UserMixin
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import check_password_hash, generate_password_hash

db = SQLAlchemy()


def utcnow():
    return datetime.now(timezone.utc).replace(tzinfo=None)


class User(UserMixin, db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    phone = db.Column(db.String(20), nullable=False)
    password_hash = db.Column(db.String(256), nullable=False)
    role = db.Column(db.String(20), nullable=False, default="citizen")  # citizen, admin, worker
    created_at = db.Column(db.DateTime, default=utcnow, nullable=False)

    complaints = db.relationship(
        "Complaint",
        back_populates="reporter",
        foreign_keys="Complaint.user_id",
        lazy="dynamic",
    )
    assigned_complaints = db.relationship(
        "Complaint",
        back_populates="worker",
        foreign_keys="Complaint.assigned_to",
        lazy="dynamic",
    )
    notifications = db.relationship(
        "Notification", back_populates="user", lazy="dynamic", cascade="all, delete-orphan"
    )

    def set_password(self, password: str) -> None:
        self.password_hash = generate_password_hash(password)

    def check_password(self, password: str) -> bool:
        return check_password_hash(self.password_hash, password)


class Ward(db.Model):
    __tablename__ = "wards"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), unique=True, nullable=False)

    complaints = db.relationship("Complaint", back_populates="ward", lazy="dynamic")


class Category(db.Model):
    __tablename__ = "categories"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), unique=True, nullable=False)

    complaints = db.relationship("Complaint", back_populates="category", lazy="dynamic")


class Complaint(db.Model):
    __tablename__ = "complaints"

    id = db.Column(db.Integer, primary_key=True)
    complaint_code = db.Column(db.String(30), unique=True, nullable=False, index=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    category_id = db.Column(db.Integer, db.ForeignKey("categories.id"), nullable=False)
    ward_id = db.Column(db.Integer, db.ForeignKey("wards.id"), nullable=False)
    description = db.Column(db.Text, nullable=False)
    latitude = db.Column(db.Float, nullable=False)
    longitude = db.Column(db.Float, nullable=False)
    photo_path = db.Column(db.String(255), nullable=True)
    after_photo_path = db.Column(db.String(255), nullable=True)
    status = db.Column(
        db.String(30), nullable=False, default="Pending"
    )  # Pending, Assigned, In Progress, Resolved
    priority = db.Column(db.String(20), nullable=False, default="Normal")  # Normal, High
    assigned_to = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True)
    admin_remarks = db.Column(db.Text, nullable=True)
    rating = db.Column(db.Integer, nullable=True)
    created_at = db.Column(db.DateTime, default=utcnow, nullable=False)
    due_at = db.Column(db.DateTime, nullable=True)
    resolved_at = db.Column(db.DateTime, nullable=True)
    worker_update_status = db.Column(db.String(30), nullable=False, default="None")
    pending_status = db.Column(db.String(30), nullable=True)
    pending_remarks = db.Column(db.Text, nullable=True)
    pending_after_photo_path = db.Column(db.String(255), nullable=True)
    worker_update_submitted_by = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True)
    worker_update_submitted_at = db.Column(db.DateTime, nullable=True)
    worker_update_admin_remarks = db.Column(db.Text, nullable=True)
    worker_update_decided_at = db.Column(db.DateTime, nullable=True)

    reporter = db.relationship("User", back_populates="complaints", foreign_keys=[user_id])
    worker = db.relationship(
        "User", back_populates="assigned_complaints", foreign_keys=[assigned_to]
    )
    category = db.relationship("Category", back_populates="complaints")
    ward = db.relationship("Ward", back_populates="complaints")
    history = db.relationship(
        "StatusHistory",
        back_populates="complaint",
        order_by="StatusHistory.timestamp.asc()",
        cascade="all, delete-orphan",
    )
    upvotes = db.relationship(
        "Upvote", back_populates="complaint", cascade="all, delete-orphan"
    )

    @property
    def upvote_count(self) -> int:
        return len(self.upvotes)

    @property
    def effective_due_at(self) -> datetime:
        return self.due_at or (self.created_at + timedelta(hours=72))

    @property
    def is_overdue(self) -> bool:
        if self.status == "Resolved":
            return False
        return utcnow() >= self.effective_due_at

    def refresh_priority(self) -> None:
        if self.upvote_count >= 5 or self.is_overdue:
            if self.priority not in ("High", "Urgent"):
                self.priority = "High"
        elif not self.priority:
            self.priority = "Normal"


class StatusHistory(db.Model):
    __tablename__ = "status_history"

    id = db.Column(db.Integer, primary_key=True)
    complaint_id = db.Column(db.Integer, db.ForeignKey("complaints.id"), nullable=False)
    status = db.Column(db.String(30), nullable=False)
    changed_by = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    timestamp = db.Column(db.DateTime, default=utcnow, nullable=False)

    complaint = db.relationship("Complaint", back_populates="history")
    actor = db.relationship("User")


class Upvote(db.Model):
    __tablename__ = "upvotes"
    __table_args__ = (
        db.UniqueConstraint("complaint_id", "user_id", name="uq_complaint_user_upvote"),
    )

    id = db.Column(db.Integer, primary_key=True)
    complaint_id = db.Column(db.Integer, db.ForeignKey("complaints.id"), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)

    complaint = db.relationship("Complaint", back_populates="upvotes")


class Notification(db.Model):
    __tablename__ = "notifications"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    message = db.Column(db.String(255), nullable=False)
    is_read = db.Column(db.Boolean, default=False, nullable=False)
    created_at = db.Column(db.DateTime, default=utcnow, nullable=False)

    user = db.relationship("User", back_populates="notifications")
