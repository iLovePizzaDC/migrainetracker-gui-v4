import NavigationLink from '@/app/components/atoms/NavigationLink';
import { NAVIGATION_LINKS } from '@/app/constants/navigation-links';
import { useUser } from '@/shared/hooks/use-user';
import { useMemo } from 'react';

interface IMobileNavigationLinks {
	toggleMenu: () => void;
}

export default function MobileNavigationLinks({ toggleMenu }: IMobileNavigationLinks) {
	const { user } = useUser();

	const availableNavigationLinks = useMemo(
		() => NAVIGATION_LINKS.filter(({ allowAnonymous }) => allowAnonymous || user !== null),
		[user],
	);

	return (
		<div className='flex flex-col gap-1'>
			{availableNavigationLinks.map((navigationLink) => (
				<NavigationLink
					key={`mobilenavigationlink-${navigationLink.to}`}
					label={navigationLink.label}
					to={navigationLink.to}
					onClick={toggleMenu}
					className='block w-full rounded-lg py-2.5 text-center text-sm'
				/>
			))}
		</div>
	);
}
