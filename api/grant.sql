-- Run as the database owner. Check the user's identity before granting access.
DECLARE @Email nvarchar(256)=N'REPLACE_WITH_VERIFIED_ACCOUNT', @Role nvarchar(20)=N'Tutor';
IF @Role NOT IN ('Tutor','Admin') THROW 50001,'Invalid role',1;
DECLARE @UserId nvarchar(450)=(SELECT Id FROM AspNetUsers WHERE NormalizedEmail=UPPER(@Email));
IF @UserId IS NULL THROW 50002,'No such user',1;
IF NOT EXISTS(SELECT 1 FROM AspNetRoles WHERE NormalizedName=UPPER(@Role))
 INSERT INTO AspNetRoles(Id,Name,NormalizedName,ConcurrencyStamp) VALUES(NEWID(),@Role,UPPER(@Role),NEWID());
INSERT INTO AspNetUserRoles(UserId,RoleId)
 SELECT @UserId,Id FROM AspNetRoles WHERE NormalizedName=UPPER(@Role)
 AND NOT EXISTS(SELECT 1 FROM AspNetUserRoles WHERE UserId=@UserId AND RoleId=AspNetRoles.Id);
