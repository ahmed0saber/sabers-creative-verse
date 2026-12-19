import { lastUpdatedYear } from "@/data/profile";

const Footer = () => {
  return (
    <footer className="pt-8 pb-24 border-t border-border bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center text-sm text-muted-foreground">
          <p>© {lastUpdatedYear} Ahmed Saber. All rights reserved.</p>
          <p className="mt-1">Developed by Ahmed Saber</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;