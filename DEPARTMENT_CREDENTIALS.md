# Department Login Credentials

## Admin Access (Full Control)
- **Username**: `admin`
- **Password**: `admin123`
- **Access**: All branches, all features

---

## Department-Level Access (Branch-Specific)

### CSE Department
- **Username**: `cse_dept`
- **Password**: `cse123`
- **Access**: CSE branch only

### ECE Department
- **Username**: `ece_dept`
- **Password**: `ece123`
- **Access**: ECE branch only

### EEE Department
- **Username**: `eee_dept`
- **Password**: `eee123`
- **Access**: EEE branch only

### MECH Department
- **Username**: `mech_dept`
- **Password**: `mech123`
- **Access**: MECH branch only

### CIVIL Department
- **Username**: `civil_dept`
- **Password**: `civil123`
- **Access**: CIVIL branch only

### IT Department
- **Username**: `it_dept`
- **Password**: `it123`
- **Access**: IT branch only

### CSM Department (Computer Science & Machine Learning)
- **Username**: `csm_dept`
- **Password**: `csm123`
- **Access**: CSM branch only

### CSD Department (Computer Science & Design)
- **Username**: `csd_dept`
- **Password**: `csd123`
- **Access**: CSD branch only

### Diploma Department
- **Username**: `diploma_dept`
- **Password**: `diploma123`
- **Access**: Diploma students only

### MTech Department (Master of Technology)
- **Username**: `mtech_dept`
- **Password**: `mtech123`
- **Access**: MTech students only

### MBA Department (Master of Business Administration)
- **Username**: `mba_dept`
- **Password**: `mba123`
- **Access**: MBA students only

### MCA Department (Master of Computer Applications)
- **Username**: `mca_dept`
- **Password**: `mca123`
- **Access**: MCA students only

---

## Usage

Department users will have:
- ✅ View exams for their branch only
- ✅ View seating arrangements for their students
- ✅ Export reports for their branch
- ❌ Cannot create/delete exams
- ❌ Cannot modify blocks/rooms
- ❌ Cannot access other branches' data

---

## Security Notes

⚠️ **Important**: These are default credentials for development. In production:
1. Change all passwords to strong, unique values
2. Use environment variables (already configured in `.env`)
3. Consider implementing password hashing
4. Add password reset functionality
5. Implement session timeouts
