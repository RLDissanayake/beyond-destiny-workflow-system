const authroizeRoles = (...allowedRoles) => {
    return (req,res,next) => {
        if(!allowedRoles.includes(req,User.role)){
            return res.status(403).json({
                message: "Access denied"
            });
        }
    }

};

export default authroizeRoles;
